"""Security regressions for the strictly read-only energy subsystem."""

from pathlib import Path

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.const import DOMAIN
from custom_components.bitcoin_home_mining_manager.diagnostics import (
    async_get_config_entry_diagnostics,
)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_energy_diagnostics_exclude_entity_ids_and_raw_prices(hass) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id="private-energy",
        data={
            "provider_type": "energy",
            "provider_instance_id": "private-energy",
            "tariff_id": "private-energy",
            "tariff_name": "Private tariff",
            "tariff_type": "fixed",
            "tariff_currency": "EUR",
            "fixed_price_per_kwh": "0.42",
            "fallback_enabled": False,
            "tariff_enabled": True,
            "assignment_scope": "global",
            "assignment_target_id": "global",
            "assignment_priority": 0,
            "price_entity_id": "sensor.secret_price",
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)

    diagnostics = await async_get_config_entry_diagnostics(hass, entry)
    rendered = repr(diagnostics)

    assert "secret_price" not in rendered
    assert "0.42" not in rendered
    assert diagnostics["privacy"]["read_only"] is True


def test_energy_runtime_contains_no_home_assistant_service_writes() -> None:
    root = (
        Path(__file__).parents[1] / "custom_components" / "bitcoin_home_mining_manager"
    )
    paths = [
        *(root / "adapters" / "energy").glob("*.py"),
        root / "coordinators" / "energy.py",
        *(root / "services").glob("energy_*.py"),
        *(root / "services").glob("tariff_*.py"),
    ]
    source = "\n".join(path.read_text() for path in paths)

    assert "async_call(" not in source
    assert "async_turn_on(" not in source
    assert "async_turn_off(" not in source

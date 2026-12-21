"""Diagnostics privacy and allow-list tests."""

import json
from pathlib import Path

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
    parse_identity,
)
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_IDENTITY_SOURCE,
    CONF_MINER_ID,
    CONF_MODEL,
    CONF_STABLE_HARDWARE_ID,
    DOMAIN,
)
from custom_components.bitcoin_home_mining_manager.diagnostics import (
    async_get_config_entry_diagnostics,
)

PAYLOAD = json.loads(
    (
        Path(__file__).parent / "fixtures" / "axeos" / "system_info_valid.json"
    ).read_text()
)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_diagnostics_redact_network_and_pool_data(hass, aioclient_mock) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    identity = parse_identity(PAYLOAD, "miner.local")
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=identity.miner_id,
        data={
            CONF_HOST: "miner.local",
            CONF_FIRMWARE_FAMILY: identity.firmware_family,
            CONF_MINER_ID: identity.miner_id,
            CONF_STABLE_HARDWARE_ID: identity.stable_hardware_id,
            CONF_IDENTITY_SOURCE: identity.identity_source,
            CONF_MODEL: identity.model,
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    result = await async_get_config_entry_diagnostics(hass, entry)
    encoded = json.dumps(result)
    assert "miner.local" not in encoded
    assert "private.pool.invalid" not in encoded
    assert "wallet" not in encoded.lower()
    assert result["privacy"]["raw_provider_payload_exported"] is False

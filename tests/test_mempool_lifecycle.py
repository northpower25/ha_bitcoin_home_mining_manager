"""Mempool setup, entity, diagnostic and unload tests."""

import json
from pathlib import Path

import pytest
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.mempool import (
    provider_instance_id,
)
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_ENTRY_TYPE,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_PROVIDER_INSTANCE_ID,
    DOMAIN,
    ENTRY_TYPE_MEMPOOL,
)
from custom_components.bitcoin_home_mining_manager.diagnostics import (
    async_get_config_entry_diagnostics,
)

FIXTURES = Path(__file__).parent / "fixtures" / "mempool"
BASE_URL = "https://mempool.invalid"


def _fixture(name: str) -> object:
    return json.loads((FIXTURES / name).read_text())


def _entry() -> MockConfigEntry:
    provider_id = provider_instance_id(BASE_URL)
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id=provider_id,
        data={
            CONF_ENTRY_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: BASE_URL,
            CONF_PROVIDER_INSTANCE_ID: provider_id,
        },
        options={CONF_MEMPOOL_CURRENCIES: ["EUR", "USD"]},
    )


def _mock_endpoints(aioclient_mock) -> None:
    aioclient_mock.get(f"{BASE_URL}/api/v1/prices", json=_fixture("prices.json"))
    aioclient_mock.get(
        f"{BASE_URL}/api/blocks/tip/height", json=_fixture("height.json")
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/hashrate/3d",
        json=_fixture("mining_hashrate_3d.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/difficulty-adjustment",
        json=_fixture("difficulty_adjustment.json"),
    )


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_lifecycle_entities_and_diagnostics(hass, aioclient_mock) -> None:
    _mock_endpoints(aioclient_mock)
    entry = _entry()
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    provider_id = entry.runtime_data.provider_instance_id
    entity_registry = er.async_get(hass)
    entities = er.async_entries_for_config_entry(entity_registry, entry.entry_id)
    assert len(entities) == 9
    assert {entity.unique_id for entity in entities} == {
        f"{DOMAIN}:{provider_id}:{key}"
        for key in (
            "btc_price_eur",
            "btc_price_usd",
            "block_height",
            "network_hashrate",
            "network_difficulty",
            "difficulty_adjustment",
            "retarget_remaining_blocks",
            "retarget_progress",
            "estimated_retarget",
        )
    }
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert len(devices) == 1

    diagnostics = await async_get_config_entry_diagnostics(hass, entry)
    assert BASE_URL not in json.dumps(diagnostics)
    assert diagnostics["provider"]["currencies"] == ["EUR", "USD"]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert not hass.data[DOMAIN].entries

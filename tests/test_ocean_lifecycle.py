"""OCEAN Home Assistant lifecycle and entity tests."""

import json
from pathlib import Path

import pytest
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.const import (
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_OCEAN_BLOCKS_INTERVAL,
    CONF_OCEAN_HISTORY_INTERVAL,
    CONF_OCEAN_INFO_INTERVAL,
    CONF_OCEAN_MEMPOOL_ENTRY_ID,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_PROVIDER_TYPE,
    DOMAIN,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_OCEAN,
    ENTRY_TYPE_POOL_ACCOUNT,
)
from custom_components.bitcoin_home_mining_manager.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.bitcoin_home_mining_manager.models import (
    WorkerMapping,
    WorkerMappingSource,
)

FIXTURES = Path(__file__).parent / "fixtures"
BASE_URL = "https://mempool.invalid"


def fixture(provider: str, name: str) -> object:
    return json.loads((FIXTURES / provider / name).read_text())


def mock_ocean_endpoints(aioclient_mock) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/prices", json=fixture("mempool", "prices.json")
    )
    aioclient_mock.get(f"{BASE_URL}/api/blocks/tip/height", text="850000")
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/hashrate/3d",
        json=fixture("mempool", "mining_hashrate_3d.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/difficulty-adjustment",
        json=fixture("mempool", "difficulty_adjustment.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pools/3d",
        json=fixture("ocean", "pools_3d.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pool/ocean",
        json=fixture("ocean", "pool.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pool/ocean/hashrate",
        json=fixture("ocean", "hashrate.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pool/ocean/blocks",
        json=fixture("ocean", "blocks.json"),
    )


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_ocean_lifecycle_entities_diagnostics_and_shared_provider(
    hass, aioclient_mock
) -> None:
    mock_ocean_endpoints(aioclient_mock)
    source = MockConfigEntry(
        domain=DOMAIN,
        title="Mempool source",
        unique_id="mempool-source",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: BASE_URL,
            CONF_PROVIDER_INSTANCE_ID: "mempool-source",
        },
        options={CONF_MEMPOOL_CURRENCIES: ["USD"]},
    )
    ocean = MockConfigEntry(
        domain=DOMAIN,
        title="OCEAN",
        unique_id="ocean:mempool-source",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_PROVIDER_INSTANCE_ID: "ocean:mempool-source",
        },
    )
    source.add_to_hass(hass)

    assert await hass.config_entries.async_setup(source.entry_id)
    ocean.add_to_hass(hass)
    assert await hass.config_entries.async_setup(ocean.entry_id)
    await hass.async_block_till_done()

    entities = er.async_entries_for_config_entry(er.async_get(hass), ocean.entry_id)
    assert len(entities) == 7
    assert {entity.unique_id for entity in entities} == {
        f"{DOMAIN}:ocean:mempool-source:{key}"
        for key in (
            "ocean_pool_hashrate",
            "ocean_network_share",
            "ocean_blocks_24h",
            "ocean_blocks_7d",
            "ocean_last_block_height",
            "ocean_last_block_time",
            "ocean_pool_available",
        )
    }
    assert ocean.runtime_data.provider._mempool is source.runtime_data.provider
    assert ocean.runtime_data.info.update_interval.total_seconds() == 900
    assert ocean.runtime_data.blocks.update_interval.total_seconds() == 300
    assert ocean.runtime_data.history.update_interval.total_seconds() == 3600
    hashrate = next(
        hass.states.get(entity.entity_id)
        for entity in entities
        if entity.unique_id.endswith(":ocean_pool_hashrate")
    )
    assert hashrate.state == "30"
    assert hashrate.attributes["unit_of_measurement"] == "EH/s"

    diagnostics = await async_get_config_entry_diagnostics(hass, ocean)
    assert diagnostics["provider"]["worker_contract"] == (
        "CONTRACT_UNVERIFIED/UNSUPPORTED"
    )
    assert BASE_URL not in json.dumps(diagnostics)
    await ocean.runtime_data.mappings.async_set_manual(
        WorkerMapping(
            "synthetic-miner",
            "ocean",
            "bc1qsynthetic-private-account",
            "private-worker",
            WorkerMappingSource.MANUAL,
        )
    )
    diagnostics = await async_get_config_entry_diagnostics(hass, ocean)
    serialized = json.dumps(diagnostics)
    assert "synthetic-private-account" not in serialized
    assert "private-worker" not in serialized
    assert diagnostics["data"]["mapping_status_counts"] == {"manual": 1}

    assert await hass.config_entries.async_unload(source.entry_id)
    assert ocean.state.value == "not_loaded"
    assert source.state.value == "not_loaded"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_ocean_loads_and_reloads_after_selected_mempool_source(
    hass, aioclient_mock
) -> None:
    mock_ocean_endpoints(aioclient_mock)
    source = MockConfigEntry(
        domain=DOMAIN,
        unique_id="mempool-ordering",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: BASE_URL,
            CONF_PROVIDER_INSTANCE_ID: "mempool-ordering",
        },
        options={CONF_MEMPOOL_CURRENCIES: ["USD"]},
    )
    ocean = MockConfigEntry(
        domain=DOMAIN,
        unique_id="ocean:mempool-ordering",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_OCEAN,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_PROVIDER_INSTANCE_ID: "ocean:mempool-ordering",
        },
        options={
            CONF_OCEAN_INFO_INTERVAL: 120,
            CONF_OCEAN_BLOCKS_INTERVAL: 90,
            CONF_OCEAN_HISTORY_INTERVAL: 7200,
        },
    )
    ocean.add_to_hass(hass)
    source.add_to_hass(hass)

    assert await hass.config_entries.async_setup(source.entry_id)
    assert ocean.state.value == "loaded"
    old_provider = ocean.runtime_data.provider._mempool
    assert ocean.runtime_data.info.update_interval.total_seconds() == 120
    assert ocean.runtime_data.blocks.update_interval.total_seconds() == 90
    assert ocean.runtime_data.history.update_interval.total_seconds() == 7200
    mapping = WorkerMapping(
        "synthetic-miner",
        "ocean",
        "synthetic-account",
        "synthetic-worker",
        WorkerMappingSource.MANUAL,
    )
    await ocean.runtime_data.mappings.async_set_manual(mapping)

    assert await hass.config_entries.async_reload(source.entry_id)
    assert source.state.value == "loaded"
    assert ocean.state.value == "loaded"
    assert ocean.runtime_data.provider._mempool is not old_provider
    restored = ocean.runtime_data.mappings.mappings
    assert len(restored) == 1
    assert restored[0].miner_id == mapping.miner_id
    assert restored[0].account_id == mapping.account_id
    assert restored[0].worker_id == mapping.worker_id
    assert restored[0].validated_at is not None
    assert await hass.config_entries.async_unload(ocean.entry_id)
    assert source.state.value == "loaded"

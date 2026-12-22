"""OCEAN Home Assistant lifecycle and entity tests."""

import json
from dataclasses import replace
from pathlib import Path

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.adapters.axeos import parse_identity
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_IDENTITY_SOURCE,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_MINER_ID,
    CONF_OCEAN_ACCOUNT_ID,
    CONF_OCEAN_ACCOUNT_INTERVAL,
    CONF_OCEAN_BLOCKS_INTERVAL,
    CONF_OCEAN_HISTORY_INTERVAL,
    CONF_OCEAN_INFO_INTERVAL,
    CONF_OCEAN_MEMPOOL_ENTRY_ID,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_PROVIDER_TYPE,
    CONF_STABLE_HARDWARE_ID,
    CONF_WORKER_ID,
    CONF_WORKER_MINER_ID,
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
OCEAN_BASE_URL = "https://api.ocean.xyz"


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
    aioclient_mock.get(f"{BASE_URL}/api/v1/fees/precise", json={})
    aioclient_mock.get(f"{BASE_URL}/api/mempool", json={})
    aioclient_mock.get(f"{BASE_URL}/api/v1/mining/reward-stats/144", json={})
    aioclient_mock.get(f"{BASE_URL}/api/blocks/tip/hash", text="")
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


def mock_ocean_account_endpoints(aioclient_mock, account: str) -> None:
    aioclient_mock.get(
        f"{OCEAN_BASE_URL}/v1/user_hashrate/{account}",
        json=fixture("ocean", "account_hashrate.json"),
    )
    aioclient_mock.get(
        f"{OCEAN_BASE_URL}/v1/user_hashrate_full/{account}",
        json=fixture("ocean", "workers.json"),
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
    assert diagnostics["provider"]["worker_contract"] == "NOT_CONFIGURED"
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


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_ocean_automatically_maps_configured_miner_worker(
    hass, aioclient_mock
) -> None:
    mock_ocean_endpoints(aioclient_mock)
    mock_ocean_account_endpoints(aioclient_mock, "synthetic-account")
    miner_payload = fixture("axeos", "system_info_valid.json")
    assert isinstance(miner_payload, dict)
    miner_payload["stratumURL"] = "mine.ocean.xyz:3333"
    miner_payload["stratumUser"] = "synthetic-account.worker-a"
    aioclient_mock.get("http://miner.local/api/system/info", json=miner_payload)
    source = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: BASE_URL,
            CONF_PROVIDER_INSTANCE_ID: "mempool-auto-mapping",
        },
        options={CONF_MEMPOOL_CURRENCIES: ["USD"]},
    )
    identity = parse_identity(miner_payload, "miner.local")
    miner_id = identity.miner_id
    miner = MockConfigEntry(
        domain=DOMAIN,
        unique_id=miner_id,
        data={
            CONF_PROVIDER_TYPE: "miner",
            CONF_HOST: "miner.local",
            CONF_MINER_ID: miner_id,
            CONF_STABLE_HARDWARE_ID: identity.stable_hardware_id,
            CONF_IDENTITY_SOURCE: identity.identity_source,
            CONF_FIRMWARE_FAMILY: identity.firmware_family,
        },
    )
    ocean = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-account",
            CONF_PROVIDER_INSTANCE_ID: "ocean-account:auto",
        },
    )
    source.add_to_hass(hass)
    miner.add_to_hass(hass)

    assert await hass.config_entries.async_setup(miner.entry_id)
    if source.state is not ConfigEntryState.LOADED:
        assert await hass.config_entries.async_setup(source.entry_id)
    ocean.add_to_hass(hass)
    if ocean.state is not ConfigEntryState.LOADED:
        assert await hass.config_entries.async_setup(ocean.entry_id)
    await hass.async_block_till_done()

    mappings = ocean.runtime_data.mappings.mappings
    assert len(mappings) == 1
    assert mappings[0].miner_id != ""
    assert mappings[0].account_id == "synthetic-account"
    assert mappings[0].worker_id == "synthetic-account.worker-a"
    assert mappings[0].source.value == "automatic"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_ocean_account_lifecycle_entities_and_privacy(
    hass, aioclient_mock
) -> None:
    mock_ocean_endpoints(aioclient_mock)
    mock_ocean_account_endpoints(aioclient_mock, "private-wallet")
    source = MockConfigEntry(
        domain=DOMAIN,
        title="Mempool source",
        unique_id="mempool-account",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: BASE_URL,
            CONF_PROVIDER_INSTANCE_ID: "mempool-account",
        },
        options={CONF_MEMPOOL_CURRENCIES: ["USD"]},
    )
    account_id = "private-wallet"
    ocean = MockConfigEntry(
        domain=DOMAIN,
        title="OCEAN account",
        unique_id="ocean-account:test",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: account_id,
            CONF_PROVIDER_INSTANCE_ID: "ocean-account:test",
        },
        options={CONF_OCEAN_ACCOUNT_INTERVAL: 60},
    )
    source.add_to_hass(hass)
    ocean.add_to_hass(hass)
    miner = MockConfigEntry(
        domain=DOMAIN,
        title="Miner",
        data={
            CONF_PROVIDER_TYPE: "miner",
            CONF_MINER_ID: "synthetic-miner",
        },
    )

    assert await hass.config_entries.async_setup(source.entry_id)
    await hass.async_block_till_done()

    assert ocean.runtime_data.account is not None
    assert ocean.runtime_data.account.update_interval.total_seconds() == 60
    assert len(ocean.runtime_data.account.data.workers) == 2
    assert ocean.runtime_data.account.data.account.unpaid_sats is None
    entities = er.async_entries_for_config_entry(er.async_get(hass), ocean.entry_id)
    assert len(entities) == 40
    serialized_entities = json.dumps(
        [(item.unique_id, item.original_name) for item in entities]
    )
    assert account_id not in serialized_entities
    assert "synthetic-account.worker-a" not in serialized_entities
    assert not any(item.unique_id.endswith(":unpaid") for item in entities)
    account_hashrate = next(
        hass.states.get(entity.entity_id)
        for entity in entities
        if entity.unique_id.endswith(":account_hashrate_60s")
    )
    assert account_hashrate.state == "125000"
    assert account_hashrate.attributes["unit_of_measurement"] == "GH/s"
    worker_hashrate = next(
        hass.states.get(entity.entity_id)
        for entity in entities
        if ":worker:" in entity.unique_id and entity.unique_id.endswith(":hashrate_60s")
    )
    assert worker_hashrate.state == "100000"
    assert worker_hashrate.attributes["unit_of_measurement"] == "GH/s"
    diagnostics = await async_get_config_entry_diagnostics(hass, ocean)
    assert diagnostics["data"]["detected_workers"] == 2
    assert diagnostics["provider"]["production_activation"] is False
    assert account_id not in json.dumps(diagnostics)
    miner.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(ocean.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_INFO_INTERVAL: 120,
            CONF_OCEAN_BLOCKS_INTERVAL: 90,
            CONF_OCEAN_HISTORY_INTERVAL: 7200,
            CONF_OCEAN_ACCOUNT_INTERVAL: 60,
            CONF_WORKER_MINER_ID: "synthetic-miner",
            CONF_WORKER_ID: "synthetic-account.worker-a",
        },
    )
    assert result["type"].value == "create_entry"
    assert any(
        mapping.miner_id == "synthetic-miner"
        and mapping.worker_id == "synthetic-account.worker-a"
        and mapping.source.value == "manual"
        for mapping in hass.data[DOMAIN].mappings.mappings
    )
    await hass.async_block_till_done()
    assignment_entities = [
        entity for entity in entities if entity.unique_id.endswith(":assigned_miner")
    ]
    assert any(
        hass.states.get(entity.entity_id).state == "synthetic-miner"
        for entity in assignment_entities
    )

    runtime = ocean.runtime_data
    runtime.account.async_set_updated_data(replace(runtime.account.data, workers=()))
    await hass.async_block_till_done()
    activity_entities = [
        item
        for item in er.async_entries_for_config_entry(
            er.async_get(hass), ocean.entry_id
        )
        if item.unique_id.endswith(":activity")
    ]
    assert activity_entities
    assert all(
        hass.states.get(item.entity_id).state == "inactive"
        for item in activity_entities
    )
    worker_provider = ocean.runtime_data.worker_provider
    assert worker_provider is not None
    assert await hass.config_entries.async_unload(ocean.entry_id)
    assert worker_provider._closed

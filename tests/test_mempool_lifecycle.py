"""Mempool setup, entity, diagnostic and unload tests."""

import asyncio
import json
from pathlib import Path
from unittest.mock import AsyncMock

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager import (
    IntegrationData,
    _async_setup_mempool_entry,
)
from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.mempool import (
    provider_instance_id,
)
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_ENTRY_TYPE,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_MEMPOOL_DIFFICULTY_INTERVAL,
    CONF_MEMPOOL_ENABLE_NETWORK,
    CONF_MEMPOOL_NETWORK_INTERVAL,
    CONF_MEMPOOL_PRICE_INTERVAL,
    CONF_PROVIDER_INSTANCE_ID,
    DOMAIN,
    ENTRY_TYPE_MEMPOOL,
)
from custom_components.bitcoin_home_mining_manager.coordinators import (
    MempoolPricesCoordinator,
)
from custom_components.bitcoin_home_mining_manager.device_manager import DeviceManager
from custom_components.bitcoin_home_mining_manager.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.bitcoin_home_mining_manager.services.worker_matching import (
    HomeAssistantWorkerMappingStore,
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


def _mock_optional_network_endpoints(aioclient_mock) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/fees/precise",
        json={
            "fastestFee": 1.0,
            "halfHourFee": 0.5,
            "hourFee": 0.2,
            "economyFee": 0.2,
            "minimumFee": 0.1,
        },
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/mempool", json={"count": 90398, "vsize": 39108110}
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/reward-stats/144",
        json={
            "totalReward": 45_369_550_000,
            "totalFee": 53_258_016,
            "totalTx": 89499,
        },
    )
    tip_hash = "a" * 64
    aioclient_mock.get(f"{BASE_URL}/api/blocks/tip/hash", text=tip_hash)
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/block/{tip_hash}",
        json={"extras": {"pool": {"name": "Foundry USA"}}},
    )


def _mock_endpoints(aioclient_mock, network_response: object = None) -> None:
    aioclient_mock.get(f"{BASE_URL}/api/v1/prices", json=_fixture("prices.json"))
    aioclient_mock.get(
        f"{BASE_URL}/api/blocks/tip/height",
        text=str(_fixture("height.json")),
        headers={"Content-Type": "text/plain"},
    )
    if network_response is None:
        aioclient_mock.get(
            f"{BASE_URL}/api/v1/mining/hashrate/3d",
            json=_fixture("mining_hashrate_3d.json"),
        )
    else:
        aioclient_mock.get(
            f"{BASE_URL}/api/v1/mining/hashrate/3d",
            text=network_response,
            headers={"Content-Type": "application/json"},
        )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/difficulty-adjustment",
        json=_fixture("difficulty_adjustment.json"),
    )
    _mock_optional_network_endpoints(aioclient_mock)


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
    assert len(entities) == 20
    assert {entity.unique_id for entity in entities} == {
        f"{DOMAIN}:{provider_id}:{key}"
        for key in (
            "btc_price_eur",
            "btc_price_usd",
            "block_height",
            "network_hashrate",
            "network_difficulty",
            "fastest_fee",
            "half_hour_fee",
            "hour_fee",
            "economy_fee",
            "minimum_fee",
            "mempool_size",
            "mempool_tx_count",
            "avg_block_fees",
            "avg_tx_fee",
            "total_miners_reward",
            "latest_block_miner",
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

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    entities = er.async_entries_for_config_entry(entity_registry, entry.entry_id)
    assert len(entities) == 20

    network_hashrate = next(
        entity for entity in entities if entity.unique_id.endswith(":network_hashrate")
    )
    network_state = hass.states.get(network_hashrate.entity_id)
    assert network_state.state == "420"
    assert network_state.attributes["unit_of_measurement"] == "EH/s"
    progress = next(
        entity for entity in entities if entity.unique_id.endswith(":retarget_progress")
    )
    progress_state = hass.states.get(progress.entity_id)
    assert progress_state.state == "42.5"

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert not hass.data[DOMAIN].entries


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_deselected_currency_entity_is_removed(hass, aioclient_mock) -> None:
    _mock_endpoints(aioclient_mock)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_MEMPOOL_CURRENCIES: ["USD"]}
    )
    await hass.async_block_till_done()

    registry = er.async_get(hass)
    entities = er.async_entries_for_config_entry(registry, entry.entry_id)
    assert len(entities) == 19
    assert all(not entity.unique_id.endswith("btc_price_eur") for entity in entities)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_options_control_intervals_and_network_entities(
    hass, aioclient_mock
) -> None:
    _mock_endpoints(aioclient_mock)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)

    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_MEMPOOL_CURRENCIES: ["USD"],
            CONF_MEMPOOL_PRICE_INTERVAL: 45,
            CONF_MEMPOOL_NETWORK_INTERVAL: 90,
            CONF_MEMPOOL_DIFFICULTY_INTERVAL: 180,
            CONF_MEMPOOL_ENABLE_NETWORK: False,
        },
    )
    await hass.async_block_till_done()

    assert entry.runtime_data.prices.update_interval.total_seconds() == 45
    assert entry.runtime_data.network.update_interval.total_seconds() == 90
    assert entry.runtime_data.difficulty.update_interval.total_seconds() == 180
    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    assert len(entities) == 1
    assert entities[0].unique_id.endswith("btc_price_usd")


async def test_cancelled_setup_closes_provider(
    hass, monkeypatch: pytest.MonkeyPatch
) -> None:
    entry = _entry()
    entry.add_to_hass(hass)
    integration = IntegrationData(
        device_manager=DeviceManager(),
        entries={},
        mappings=HomeAssistantWorkerMappingStore(hass),
    )
    started = asyncio.Event()
    blocked = asyncio.Event()
    close = AsyncMock()

    async def wait_forever(_coordinator: MempoolPricesCoordinator) -> None:
        started.set()
        await blocked.wait()

    monkeypatch.setattr(
        MempoolPricesCoordinator, "async_config_entry_first_refresh", wait_forever
    )
    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.adapters.bitcoin."
        "mempool.MempoolProvider.async_close",
        close,
    )

    setup = asyncio.create_task(_async_setup_mempool_entry(hass, entry, integration))
    await started.wait()
    setup.cancel()
    with pytest.raises(asyncio.CancelledError):
        await setup

    close.assert_awaited_once()
    assert not integration.entries


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_optional_network_protocol_failure_does_not_block_setup(
    hass, aioclient_mock
) -> None:
    _mock_endpoints(aioclient_mock, "{invalid")
    entry = _entry()
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    price = next(
        entity for entity in entities if entity.unique_id.endswith(":btc_price_usd")
    )
    network_hashrate = next(
        entity for entity in entities if entity.unique_id.endswith(":network_hashrate")
    )
    assert hass.states.get(price.entity_id) is not None
    assert hass.states.get(network_hashrate.entity_id).state == "unavailable"
    assert not entry.runtime_data.network.last_update_success


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_price_protocol_failure_loads_without_retry_loop(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/prices",
        text="{invalid",
        headers={"Content-Type": "application/json"},
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/blocks/tip/height",
        text=str(_fixture("height.json")),
        headers={"Content-Type": "text/plain"},
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/hashrate/3d",
        json=_fixture("mining_hashrate_3d.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/difficulty-adjustment",
        json=_fixture("difficulty_adjustment.json"),
    )
    _mock_optional_network_endpoints(aioclient_mock)
    entry = _entry()
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.LOADED
    assert not entry.runtime_data.prices.last_update_success
    assert entry.runtime_data.network.last_update_success


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_price_transient_failure_retries_setup(hass, aioclient_mock) -> None:
    aioclient_mock.get(f"{BASE_URL}/api/v1/prices", status=500)
    entry = _entry()
    entry.add_to_hass(hass)

    assert not await hass.config_entries.async_setup(entry.entry_id)

    assert entry.state is ConfigEntryState.SETUP_RETRY

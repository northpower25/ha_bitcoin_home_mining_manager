"""OCEAN Home Assistant config-flow tests."""

import json
from pathlib import Path

import pytest
from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.adapters.axeos import parse_identity
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_COMPLETE_CONFIRM,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_OCEAN_ACCOUNT_ID,
    CONF_OCEAN_ACCOUNT_INTERVAL,
    CONF_OCEAN_BLOCKS_INTERVAL,
    CONF_OCEAN_HISTORY_INTERVAL,
    CONF_OCEAN_INFO_INTERVAL,
    CONF_OCEAN_MEMPOOL_ENTRY_ID,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_PROVIDER_TYPE,
    DOMAIN,
    ENTRY_TYPE_COMPLETE,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_OCEAN,
    ENTRY_TYPE_POOL_ACCOUNT,
)


def mempool_entry(entry_id: str, title: str) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        entry_id=entry_id,
        title=title,
        state=ConfigEntryState.LOADED,
        unique_id=f"mempool-{entry_id}",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: f"https://{entry_id}.invalid",
            CONF_PROVIDER_INSTANCE_ID: f"mempool-{entry_id}",
        },
    )


def _selector_option(result, field: str) -> str:
    for marker, value in result["data_schema"].schema.items():
        if marker.schema == field:
            return value.config["options"][0]["value"]
    raise AssertionError(f"missing selector for {field}")


def _mock_ocean_account(aioclient_mock, account_id: str) -> None:
    fixture_dir = Path(__file__).parent / "fixtures" / "ocean"
    aioclient_mock.get(
        f"https://api.ocean.xyz/v1/user_hashrate/{account_id}",
        json=json.loads((fixture_dir / "account_hashrate.json").read_text()),
    )
    aioclient_mock.get(
        f"https://api.ocean.xyz/v1/user_hashrate_full/{account_id}",
        json=json.loads((fixture_dir / "workers.json").read_text()),
    )


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_ocean_requires_existing_mempool_source(hass) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT}
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "mempool_required"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_ocean_selects_shared_mempool_source(hass, aioclient_mock) -> None:
    first = mempool_entry("first", "First")
    second = mempool_entry("second", "Second")
    first.add_to_hass(hass)
    second.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT}
    )
    assert result["step_id"] == "ocean"

    _mock_ocean_account(aioclient_mock, "synthetic-wallet-two")
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_MEMPOOL_ENTRY_ID: second.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-wallet-two",
        },
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_PROVIDER_TYPE] == ENTRY_TYPE_POOL_ACCOUNT
    assert result["data"][CONF_OCEAN_MEMPOOL_ENTRY_ID] == second.entry_id
    assert result["data"][CONF_OCEAN_ACCOUNT_ID] == "synthetic-wallet-two"
    assert result["data"][CONF_PROVIDER_INSTANCE_ID].startswith("ocean-account:")


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_duplicate_ocean_source_is_aborted(hass, aioclient_mock) -> None:
    source = mempool_entry("source", "Source")
    source.add_to_hass(hass)
    existing = MockConfigEntry(
        domain=DOMAIN,
        state=ConfigEntryState.LOADED,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_OCEAN,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-wallet-one",
            CONF_PROVIDER_INSTANCE_ID: "ocean:mempool-source",
        },
    )
    existing.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    _mock_ocean_account(aioclient_mock, "synthetic-wallet-one")
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-wallet-one",
        },
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_ocean_options_persist_independent_intervals(hass) -> None:
    source = mempool_entry("source", "Source")
    ocean = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-wallet",
            CONF_PROVIDER_INSTANCE_ID: "ocean:mempool-source",
        },
    )
    source.add_to_hass(hass)
    ocean.add_to_hass(hass)

    result = await hass.config_entries.options.async_init(ocean.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_INFO_INTERVAL: 120,
            CONF_OCEAN_BLOCKS_INTERVAL: 90,
            CONF_OCEAN_HISTORY_INTERVAL: 7200,
            CONF_OCEAN_ACCOUNT_INTERVAL: 60,
        },
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert ocean.options == {
        CONF_OCEAN_INFO_INTERVAL: 120,
        CONF_OCEAN_BLOCKS_INTERVAL: 90,
        CONF_OCEAN_HISTORY_INTERVAL: 7200,
        CONF_OCEAN_ACCOUNT_INTERVAL: 60,
    }


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_multiple_wallets_can_share_one_mempool_source(
    hass, aioclient_mock
) -> None:
    source = mempool_entry("source", "Source")
    existing = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-wallet-one",
            CONF_PROVIDER_INSTANCE_ID: "ocean:one",
        },
    )
    source.add_to_hass(hass)
    existing.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT}
    )
    _mock_ocean_account(aioclient_mock, "synthetic-wallet-two")
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-wallet-two",
        },
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_reconfigure_preserves_ocean_account_identity(
    hass, aioclient_mock
) -> None:
    first = mempool_entry("first", "First")
    second = mempool_entry("second", "Second")
    ocean = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: first.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "stable-private-wallet",
            CONF_PROVIDER_INSTANCE_ID: "ocean-account:stable",
        },
    )
    first.add_to_hass(hass)
    second.add_to_hass(hass)
    ocean.add_to_hass(hass)

    _mock_ocean_account(aioclient_mock, "stable-private-wallet")
    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={
            "source": config_entries.SOURCE_RECONFIGURE,
            "entry_id": ocean.entry_id,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_MEMPOOL_ENTRY_ID: second.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "stable-private-wallet",
        },
    )

    assert result["type"] is FlowResultType.ABORT
    assert ocean.data[CONF_OCEAN_MEMPOOL_ENTRY_ID] == second.entry_id
    assert ocean.data[CONF_OCEAN_ACCOUNT_ID] == "stable-private-wallet"
    assert ocean.data[CONF_PROVIDER_INSTANCE_ID] == "ocean-account:stable"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_complete_flow_creates_independent_component_entries(
    hass, aioclient_mock
) -> None:
    fixture_dir = Path(__file__).parent / "fixtures"
    miner_payload = json.loads(
        (fixture_dir / "axeos" / "system_info_valid.json").read_text()
    )
    prices = json.loads((fixture_dir / "mempool" / "prices.json").read_text())
    base_url = "https://mempool.complete.invalid"
    aioclient_mock.get(f"{base_url}/api/v1/prices", json=prices)
    aioclient_mock.get(f"{base_url}/api/blocks/tip/height", text="850000")
    aioclient_mock.get(
        f"{base_url}/api/v1/mining/hashrate/3d",
        json=json.loads(
            (fixture_dir / "mempool" / "mining_hashrate_3d.json").read_text()
        ),
    )
    aioclient_mock.get(
        f"{base_url}/api/v1/difficulty-adjustment",
        json=json.loads(
            (fixture_dir / "mempool" / "difficulty_adjustment.json").read_text()
        ),
    )
    aioclient_mock.get(
        f"{base_url}/api/v1/mining/pools/3d",
        json=json.loads((fixture_dir / "ocean" / "pools_3d.json").read_text()),
    )
    aioclient_mock.get(
        f"{base_url}/api/v1/mining/pool/ocean",
        json=json.loads((fixture_dir / "ocean" / "pool.json").read_text()),
    )
    aioclient_mock.get(
        f"{base_url}/api/v1/mining/pool/ocean/hashrate",
        json=json.loads((fixture_dir / "ocean" / "hashrate.json").read_text()),
    )
    aioclient_mock.get(
        f"{base_url}/api/v1/mining/pool/ocean/blocks",
        json=json.loads((fixture_dir / "ocean" / "blocks.json").read_text()),
    )
    aioclient_mock.get(
        "https://api.ocean.xyz/v1/user_hashrate/synthetic-complete-account",
        json=json.loads((fixture_dir / "ocean" / "account_hashrate.json").read_text()),
    )
    aioclient_mock.get(
        "https://api.ocean.xyz/v1/user_hashrate_full/synthetic-complete-account",
        json=json.loads((fixture_dir / "ocean" / "workers.json").read_text()),
    )
    aioclient_mock.get(
        "http://miner.complete.invalid/api/system/info", json=miner_payload
    )

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_COMPLETE}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "setup_mempool": True,
            "setup_miner": True,
            "setup_pool": True,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_MEMPOOL_BASE_URL: base_url,
            CONF_MEMPOOL_CURRENCIES: ["USD"],
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"miner_method": "manual"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": "miner.complete.invalid"}
    )
    source_id = _selector_option(result, CONF_OCEAN_MEMPOOL_ENTRY_ID)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source_id,
            CONF_OCEAN_ACCOUNT_ID: "synthetic-complete-account",
        },
    )
    assert result["step_id"] == "complete_workers"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["step_id"] == "complete_summary"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_COMPLETE_CONFIRM: True}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    entries = hass.config_entries.async_entries(DOMAIN)
    assert {entry.data[CONF_PROVIDER_TYPE] for entry in entries} == {
        ENTRY_TYPE_MEMPOOL,
        ENTRY_TYPE_MINER,
        ENTRY_TYPE_POOL_ACCOUNT,
    }
    mempool = next(
        entry
        for entry in entries
        if entry.data[CONF_PROVIDER_TYPE] == ENTRY_TYPE_MEMPOOL
    )
    ocean = next(
        entry
        for entry in entries
        if entry.data[CONF_PROVIDER_TYPE] == ENTRY_TYPE_POOL_ACCOUNT
    )
    assert mempool.entry_id == source_id
    assert ocean.data[CONF_OCEAN_MEMPOOL_ENTRY_ID] == mempool.entry_id


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_complete_flow_rechecks_unique_identity_at_confirmation(
    hass, aioclient_mock
) -> None:
    miner_payload = json.loads(
        (
            Path(__file__).parent / "fixtures" / "axeos" / "system_info_valid.json"
        ).read_text()
    )
    aioclient_mock.get(
        "http://miner.duplicate.invalid/api/system/info", json=miner_payload
    )
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_COMPLETE}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "setup_mempool": False,
            "setup_miner": True,
            "setup_pool": False,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"miner_method": "manual"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": "miner.duplicate.invalid"}
    )
    identity = parse_identity(miner_payload, "miner.duplicate.invalid")
    MockConfigEntry(domain=DOMAIN, unique_id=identity.miner_id, data={}).add_to_hass(
        hass
    )

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_COMPLETE_CONFIRM: True}
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"

"""OCEAN Home Assistant config-flow tests."""

import json
from pathlib import Path

import pytest
from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.const import (
    CONF_MEMPOOL_BASE_URL,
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
async def test_reconfigure_rejects_ocean_account_identity_change(hass) -> None:
    source = mempool_entry("source", "Source")
    ocean = MockConfigEntry(
        domain=DOMAIN,
        unique_id="ocean-account:stable",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "stable-private-wallet",
            CONF_PROVIDER_INSTANCE_ID: "ocean-account:stable",
        },
    )
    source.add_to_hass(hass)
    ocean.add_to_hass(hass)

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
            CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
            CONF_OCEAN_ACCOUNT_ID: "different-private-wallet",
        },
    )

    assert result["errors"] == {CONF_OCEAN_ACCOUNT_ID: "account_identity_conflict"}
    assert ocean.data[CONF_OCEAN_ACCOUNT_ID] == "stable-private-wallet"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_guided_setup_replaces_deferred_entry_point(hass) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    selector_config = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == CONF_PROVIDER_TYPE
    )
    assert "complete" in selector_config["options"]

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_COMPLETE}
    )
    assert result["step_id"] == "guided_modules"

    assert not hass.config_entries.async_entries(DOMAIN)

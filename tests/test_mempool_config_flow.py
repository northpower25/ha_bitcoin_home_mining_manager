"""Mempool Home Assistant config and options tests."""

import json
from pathlib import Path
from unittest.mock import AsyncMock

import pytest
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.mempool import (
    provider_instance_id,
)
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_PROVIDER_TYPE,
    DOMAIN,
    ENTRY_TYPE_MEMPOOL,
)

PRICES = json.loads(
    (Path(__file__).parent / "fixtures" / "mempool" / "prices.json").read_text()
)


def _mock_provider_endpoints(aioclient_mock, base_url: str) -> None:
    fixtures = Path(__file__).parent / "fixtures" / "mempool"
    aioclient_mock.get(f"{base_url}/api/v1/prices", json=PRICES)
    aioclient_mock.get(
        f"{base_url}/api/blocks/tip/height",
        json=json.loads((fixtures / "height.json").read_text()),
    )
    aioclient_mock.get(
        f"{base_url}/api/v1/mining/hashrate/3d",
        json=json.loads((fixtures / "mining_hashrate_3d.json").read_text()),
    )
    aioclient_mock.get(
        f"{base_url}/api/v1/difficulty-adjustment",
        json=json.loads((fixtures / "difficulty_adjustment.json").read_text()),
    )


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_user_flow_uses_normalized_url(hass, aioclient_mock) -> None:
    _mock_provider_endpoints(aioclient_mock, "https://mempool.invalid")
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "HTTPS://MEMPOOL.INVALID/",
            CONF_MEMPOOL_CURRENCIES: ["USD", "EUR"],
        },
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_MEMPOOL_BASE_URL] == "https://mempool.invalid"
    assert result["data"][CONF_PROVIDER_TYPE] == ENTRY_TYPE_MEMPOOL
    assert result["options"][CONF_MEMPOOL_CURRENCIES] == ["EUR", "USD"]
    assert len(hass.config_entries.async_entries(DOMAIN)) == 1
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert entry.unique_id == provider_instance_id("https://mempool.invalid")


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_options_preserve_selected_currencies(hass) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://mempool.invalid",
        },
        options={CONF_MEMPOOL_CURRENCIES: ["EUR"]},
    )
    entry.add_to_hass(hass)

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_MEMPOOL_CURRENCIES: ["USD", "EUR"]}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options[CONF_MEMPOOL_CURRENCIES] == ["USD", "EUR"]


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_reconfigure_preserves_provider_identity(
    hass, aioclient_mock, monkeypatch: pytest.MonkeyPatch
) -> None:
    old_provider_id = "mempool-stable-instance"
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=old_provider_id,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://old.invalid",
            CONF_PROVIDER_INSTANCE_ID: old_provider_id,
        },
        options={CONF_MEMPOOL_CURRENCIES: ["USD"]},
    )
    entry.add_to_hass(hass)
    aioclient_mock.get("https://new.invalid/api/v1/prices", json=PRICES)
    reload_entry = AsyncMock()
    monkeypatch.setattr(hass.config_entries, "async_reload", reload_entry)

    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={
            "source": config_entries.SOURCE_RECONFIGURE,
            "entry_id": entry.entry_id,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {CONF_MEMPOOL_BASE_URL: "https://new.invalid"},
    )

    assert result["type"] is FlowResultType.ABORT
    assert entry.unique_id == old_provider_id
    assert entry.data[CONF_PROVIDER_INSTANCE_ID] == old_provider_id
    assert entry.data[CONF_MEMPOOL_BASE_URL] == "https://new.invalid"
    reload_entry.assert_awaited_once_with(entry.entry_id)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_flow_coexists_with_existing_miner(hass, aioclient_mock) -> None:
    miner = MockConfigEntry(
        domain=DOMAIN,
        title="Miner",
        data={"host": "miner.local", "miner_id": "axeos-existing"},
        unique_id="axeos-existing",
    )
    miner.add_to_hass(hass)
    _mock_provider_endpoints(aioclient_mock, "https://mempool.invalid")

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://mempool.invalid",
            CONF_MEMPOOL_CURRENCIES: ["USD"],
        },
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert {entry.unique_id for entry in hass.config_entries.async_entries(DOMAIN)} == {
        "axeos-existing",
        provider_instance_id("https://mempool.invalid"),
    }


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_two_distinct_mempool_instances_are_created(hass, aioclient_mock) -> None:
    for base_url in ("https://one.invalid", "https://two.invalid"):
        _mock_provider_endpoints(aioclient_mock, base_url)
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_USER}
        )
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"],
            {
                CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
                CONF_MEMPOOL_BASE_URL: base_url,
                CONF_MEMPOOL_CURRENCIES: ["EUR"],
            },
        )
        assert result["type"] is FlowResultType.CREATE_ENTRY

    assert len(hass.config_entries.async_entries(DOMAIN)) == 2


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_duplicate_normalized_mempool_instance_is_aborted(
    hass, aioclient_mock
) -> None:
    _mock_provider_endpoints(aioclient_mock, "https://mempool.invalid")
    first = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    await hass.config_entries.flow.async_configure(
        first["flow_id"],
        {
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://mempool.invalid",
            CONF_MEMPOOL_CURRENCIES: ["USD"],
        },
    )

    duplicate = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    duplicate = await hass.config_entries.flow.async_configure(
        duplicate["flow_id"],
        {
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "HTTPS://MEMPOOL.INVALID/",
            CONF_MEMPOOL_CURRENCIES: ["EUR"],
        },
    )

    assert duplicate["type"] is FlowResultType.ABORT
    assert duplicate["reason"] == "already_configured"
    assert len(hass.config_entries.async_entries(DOMAIN)) == 1


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_duplicate_mempool_url_with_legacy_id_is_aborted(
    hass, aioclient_mock
) -> None:
    legacy = MockConfigEntry(
        domain=DOMAIN,
        unique_id="mempool-old-instance",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://mempool.invalid",
            CONF_PROVIDER_INSTANCE_ID: "mempool-old-instance",
        },
    )
    legacy.add_to_hass(hass)
    _mock_provider_endpoints(aioclient_mock, "https://mempool.invalid")

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "HTTPS://MEMPOOL.INVALID/",
            CONF_MEMPOOL_CURRENCIES: ["USD"],
        },
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"
    assert len(hass.config_entries.async_entries(DOMAIN)) == 1


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_invalid_api_response_is_reported(hass, aioclient_mock) -> None:
    aioclient_mock.get(
        "https://mempool.invalid/api/v1/prices", json={"unexpected": True}
    )
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://mempool.invalid",
            CONF_MEMPOOL_CURRENCIES: ["USD"],
        },
    )

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "cannot_connect"}
    assert not hass.config_entries.async_entries(DOMAIN)

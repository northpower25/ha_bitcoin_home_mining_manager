"""Mempool Home Assistant config and options tests."""

import json
from pathlib import Path

import pytest
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.const import (
    CONF_ENTRY_TYPE,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    DOMAIN,
    ENTRY_TYPE_MEMPOOL,
)

PRICES = json.loads(
    (Path(__file__).parent / "fixtures" / "mempool" / "prices.json").read_text()
)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_user_flow_uses_normalized_url(hass, aioclient_mock) -> None:
    aioclient_mock.get("https://mempool.invalid/api/v1/prices", json=PRICES)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_ENTRY_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "HTTPS://MEMPOOL.INVALID/",
            CONF_MEMPOOL_CURRENCIES: ["USD", "EUR"],
        },
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_MEMPOOL_BASE_URL] == "https://mempool.invalid"
    assert result["options"][CONF_MEMPOOL_CURRENCIES] == ["EUR", "USD"]


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_mempool_options_preserve_selected_currencies(hass) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_ENTRY_TYPE: ENTRY_TYPE_MEMPOOL,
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

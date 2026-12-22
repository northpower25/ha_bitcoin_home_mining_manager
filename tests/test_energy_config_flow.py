"""Offline tests for the read-only energy config and options flow."""

import pytest
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.const import (
    CONF_ASSIGNMENT_SCOPE,
    CONF_ASSIGNMENT_TARGET_ID,
    CONF_COMPLETE_CONFIRM,
    CONF_PROVIDER_TYPE,
    CONF_TARIFF_CURRENCY,
    CONF_TARIFF_FIXED_PRICE,
    CONF_TARIFF_NAME,
    CONF_TARIFF_TYPE,
    DOMAIN,
    ENTRY_TYPE_ENERGY,
    TARIFF_TYPE_FIXED,
)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_fixed_tariff_setup_needs_no_external_entity(hass) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_NAME: "Household",
            CONF_TARIFF_TYPE: TARIFF_TYPE_FIXED,
            CONF_TARIFF_CURRENCY: "EUR",
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_FIXED_PRICE: 0,
            "fallback_enabled": False,
            "energy_max_data_age": 900,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_ASSIGNMENT_SCOPE: "global",
            CONF_ASSIGNMENT_TARGET_ID: "",
            "assignment_priority": 0,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_COMPLETE_CONFIRM: True}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_PROVIDER_TYPE] == ENTRY_TYPE_ENERGY
    assert float(result["data"][CONF_TARIFF_FIXED_PRICE]) == 0


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dynamic_tariff_requires_available_entity(hass) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_NAME: "Dynamic",
            CONF_TARIFF_TYPE: "dynamic_entity",
            CONF_TARIFF_CURRENCY: "EUR",
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "price_entity_id": "sensor.missing_price",
            "fallback_enabled": False,
            "energy_max_data_age": 900,
        },
    )

    assert result["errors"] == {"price_entity_id": "energy_entity_unavailable"}


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_options_allow_atomic_tariff_type_change(hass) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY,
            "provider_instance_id": "options-energy",
            "tariff_id": "options-energy",
            CONF_TARIFF_NAME: "Options",
            CONF_TARIFF_TYPE: TARIFF_TYPE_FIXED,
            CONF_TARIFF_CURRENCY: "EUR",
            CONF_TARIFF_FIXED_PRICE: "0.20",
            "fallback_enabled": False,
            "tariff_enabled": True,
            "assignment_scope": "global",
            "assignment_target_id": "global",
            "assignment_priority": 0,
        },
    )
    entry.add_to_hass(hass)
    hass.states.async_set(
        "sensor.dynamic_price",
        "-0.01",
        {"unit_of_measurement": "EUR/kWh"},
    )

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_NAME: "Dynamic options",
            CONF_TARIFF_TYPE: "dynamic_entity",
            "tariff_enabled": True,
            "price_entity_id": "sensor.dynamic_price",
            "fallback_enabled": False,
            "energy_max_data_age": 900,
            "assignment_scope": "global",
            "assignment_target_id": "global",
            "energy_miner_ids": [],
        },
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_TARIFF_TYPE] == "dynamic_entity"

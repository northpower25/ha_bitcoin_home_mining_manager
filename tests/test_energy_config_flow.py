"""Offline tests for the read-only energy config and options flow."""

from unittest.mock import AsyncMock

import pytest
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.const import (
    CONF_ASSIGNMENT_SCOPE,
    CONF_ASSIGNMENT_TARGET_ID,
    CONF_COMPLETE_CONFIRM,
    CONF_ENERGY_MAX_DATA_AGE,
    CONF_ENERGY_MINER_IDS,
    CONF_PROVIDER_TYPE,
    CONF_TARIFF_CURRENCY,
    CONF_TARIFF_ENABLED,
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


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_energy_options_reject_invalid_data_age(hass) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY,
            "provider_instance_id": "age-energy",
            "tariff_id": "age-energy",
            CONF_TARIFF_NAME: "Options age",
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

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_NAME: "Options age",
            CONF_TARIFF_TYPE: TARIFF_TYPE_FIXED,
            CONF_TARIFF_CURRENCY: "EUR",
            "tariff_enabled": True,
            CONF_TARIFF_FIXED_PRICE: 0.2,
            "fallback_enabled": False,
            CONF_ENERGY_MAX_DATA_AGE: 0,
            "assignment_scope": "global",
            "assignment_target_id": "global",
            "energy_miner_ids": [],
        },
    )

    assert result["errors"] == {CONF_ENERGY_MAX_DATA_AGE: "invalid_max_data_age"}
    assert entry.options == {}


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_tariff_setup_requires_price_for_enabled_fallback(hass) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_NAME: "Fallback",
            CONF_TARIFF_TYPE: TARIFF_TYPE_FIXED,
            CONF_TARIFF_CURRENCY: "EUR",
            CONF_TARIFF_ENABLED: True,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_FIXED_PRICE: 0.3,
            "fallback_enabled": True,
            CONF_ENERGY_MAX_DATA_AGE: 900,
        },
    )

    assert result["errors"] == {"fallback_price_per_kwh": "fallback_price_required"}


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_tariff_setup_rejects_unknown_miner_assignment(hass) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_NAME: "Miner tariff",
            CONF_TARIFF_TYPE: TARIFF_TYPE_FIXED,
            CONF_TARIFF_CURRENCY: "EUR",
            CONF_TARIFF_ENABLED: True,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_FIXED_PRICE: 0.3,
            "fallback_enabled": False,
            CONF_ENERGY_MAX_DATA_AGE: 900,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_ASSIGNMENT_SCOPE: "miner",
            CONF_ENERGY_MINER_IDS: ["unknown-miner"],
            "assignment_priority": 0,
        },
    )

    assert result["errors"] == {CONF_ENERGY_MINER_IDS: "unknown_miner"}


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_energy_reconfigure_preserves_profile_identity(
    hass, monkeypatch: pytest.MonkeyPatch
) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id="energy-stable",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY,
            "provider_instance_id": "energy-stable",
            "tariff_id": "energy-stable",
            CONF_TARIFF_NAME: "Old tariff",
            CONF_TARIFF_TYPE: TARIFF_TYPE_FIXED,
            CONF_TARIFF_CURRENCY: "EUR",
            CONF_TARIFF_FIXED_PRICE: "0.20",
            "fallback_enabled": False,
            "tariff_enabled": True,
            CONF_ASSIGNMENT_SCOPE: "global",
            CONF_ASSIGNMENT_TARGET_ID: "global",
            "assignment_priority": 0,
        },
    )
    entry.add_to_hass(hass)
    reload_entry = AsyncMock()
    monkeypatch.setattr(hass.config_entries, "async_reload", reload_entry)

    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={
            "source": config_entries.SOURCE_RECONFIGURE,
            "entry_id": entry.entry_id,
        },
    )
    assert result["step_id"] == "energy"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_NAME: "New tariff",
            CONF_TARIFF_TYPE: TARIFF_TYPE_FIXED,
            CONF_TARIFF_CURRENCY: "EUR",
            CONF_TARIFF_ENABLED: False,
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_TARIFF_FIXED_PRICE: 0.25,
            "fallback_enabled": False,
            CONF_ENERGY_MAX_DATA_AGE: 900,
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

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    assert entry.unique_id == "energy-stable"
    assert entry.data["provider_instance_id"] == "energy-stable"
    assert entry.data["tariff_id"] == "energy-stable"
    assert entry.data[CONF_TARIFF_NAME] == "New tariff"
    assert entry.data[CONF_TARIFF_ENABLED] is False
    reload_entry.assert_awaited_once_with(entry.entry_id)

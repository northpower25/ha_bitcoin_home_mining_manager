"""Home Assistant setup, entities, reload, and unload tests."""

import json
from pathlib import Path

import pytest
from homeassistant.config_entries import ConfigEntryState
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager import async_migrate_entry
from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
    parse_identity,
)
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_IDENTITY_SOURCE,
    CONF_MINER_ID,
    CONF_MODEL,
    CONF_SCAN_INTERVAL,
    CONF_STABLE_HARDWARE_ID,
    DOMAIN,
    ENTRY_TYPE_ENERGY,
    LEGACY_CONF_ENTRY_TYPE,
)

PAYLOAD = json.loads(
    (
        Path(__file__).parent / "fixtures" / "axeos" / "system_info_valid.json"
    ).read_text()
)


def config_entry() -> MockConfigEntry:
    identity = parse_identity(PAYLOAD, "miner.local")
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id=identity.miner_id,
        data={
            CONF_HOST: "miner.local",
            CONF_FIRMWARE_FAMILY: identity.firmware_family,
            CONF_MINER_ID: identity.miner_id,
            CONF_STABLE_HARDWARE_ID: identity.stable_hardware_id,
            CONF_IDENTITY_SOURCE: identity.identity_source,
            CONF_MODEL: identity.model,
        },
    )


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_setup_reload_and_unload(hass, aioclient_mock) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    entry = config_entry()
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    hashrate = hass.states.get("sensor.mock_title_hashrate")
    assert hashrate.state == "1200.5"
    assert hashrate.attributes["unit_of_measurement"] == "GH/s"
    assert hass.states.get("sensor.mock_title_uptime").state == "86400"
    assert len(hass.states.async_entity_ids("sensor")) == 18
    assert len(hass.states.async_entity_ids("binary_sensor")) == 1

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("sensor.mock_title_hashrate").state == "unavailable"
    assert not hass.data[DOMAIN].entries


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_offline_setup_is_retried(hass, aioclient_mock) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", exc=TimeoutError)
    entry = config_entry()
    entry.add_to_hass(hass)

    assert not await hass.config_entries.async_setup(entry.entry_id)
    assert entry.state is ConfigEntryState.SETUP_RETRY


@pytest.mark.usefixtures("enable_custom_integrations")
@pytest.mark.parametrize(
    ("scope", "target"),
    [
        ("global", "global"),
        ("site", "home"),
    ],
)
async def test_energy_entry_exposes_configured_miner_fleet_power(
    hass, aioclient_mock, scope, target
) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    miner = config_entry()
    miner.add_to_hass(hass)
    assert await hass.config_entries.async_setup(miner.entry_id)
    await hass.async_block_till_done()

    energy = MockConfigEntry(
        domain=DOMAIN,
        unique_id="fixed-energy",
        data={
            "provider_type": ENTRY_TYPE_ENERGY,
            "provider_instance_id": "fixed-energy",
            "tariff_id": "fixed-energy",
            "tariff_name": "Fixed",
            "tariff_type": "fixed",
            "tariff_currency": "EUR",
            "fixed_price_per_kwh": "0.28",
            "fallback_enabled": False,
            "tariff_enabled": True,
            "assignment_scope": scope,
            "assignment_target_id": target,
            "energy_miner_ids": [miner.data[CONF_MINER_ID]] if scope == "site" else [],
            "assignment_priority": 0,
        },
    )
    energy.add_to_hass(hass)
    assert await hass.config_entries.async_setup(energy.entry_id)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.mock_title_fleet_power_total").state == "17.5"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_option_change_reloads_coordinator_interval(hass, aioclient_mock) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    entry = config_entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)

    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SCAN_INTERVAL: 60}
    )
    await hass.async_block_till_done()

    assert entry.runtime_data.coordinator.configured_scan_interval == 60


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_legacy_entry_migrates_without_changing_identity(hass) -> None:
    entry = config_entry()
    data = dict(entry.data)
    data[LEGACY_CONF_ENTRY_TYPE] = "miner"
    entry = MockConfigEntry(
        domain=DOMAIN,
        version=1,
        unique_id=entry.unique_id,
        data=data,
    )
    entry.add_to_hass(hass)

    assert await async_migrate_entry(hass, entry)
    assert entry.version == 2
    assert entry.data["provider_type"] == "miner"
    assert entry.unique_id == entry.data[CONF_MINER_ID]

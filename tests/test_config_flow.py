"""Home Assistant config and options flow tests."""

import json
from pathlib import Path

import pytest
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
    parse_identity,
    parse_snapshot,
)
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_MINER_DISCOVERY_NETWORK,
    CONF_MINER_METHOD,
    CONF_PROVIDER_TYPE,
    CONF_SCAN_INTERVAL,
    DOMAIN,
    ENTRY_TYPE_MINER,
    MINER_METHOD_DISCOVERY,
)
from custom_components.bitcoin_home_mining_manager.discovery import (
    MinerDiscoveryResult,
)

PAYLOAD = json.loads(
    (
        Path(__file__).parent / "fixtures" / "axeos" / "system_info_valid.json"
    ).read_text()
)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_successful_user_flow(hass, aioclient_mock) -> None:
    host = "127.0.0.1"
    aioclient_mock.get(f"http://{host}/api/system/info", json=PAYLOAD)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["step_id"] == "user"
    assert set(result["data_schema"].schema) == {CONF_PROVIDER_TYPE}
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_MINER}
    )
    assert result["step_id"] == "miner"
    assert set(result["data_schema"].schema) == {CONF_MINER_METHOD}
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_METHOD: "manual"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": host}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"]["miner_id"].startswith("axeos-")
    assert result["data"][CONF_PROVIDER_TYPE] == ENTRY_TYPE_MINER
    assert result["result"].unique_id == parse_identity(PAYLOAD, host).miner_id


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_duplicate_device_is_aborted(hass, aioclient_mock) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
        parse_identity,
    )

    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=parse_identity(PAYLOAD, "miner.local").miner_id,
        data={"host": "old.local"},
    )
    entry.add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_MINER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_METHOD: "manual"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": "miner.local"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_connection_error_is_reported(hass, aioclient_mock) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", exc=TimeoutError)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_MINER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_METHOD: "manual"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": "miner.local"}
    )
    assert result["errors"] == {"base": "cannot_connect"}


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_options_reject_invalid_interval(hass) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SCAN_INTERVAL: 4}
    )
    assert result["errors"] == {CONF_SCAN_INTERVAL: "invalid_scan_interval"}


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_discovery_marks_existing_and_validates_before_adoption(
    hass, monkeypatch
) -> None:
    identity = parse_identity(PAYLOAD, "10.0.0.2")
    from pytest_homeassistant_custom_component.common import MockConfigEntry

    MockConfigEntry(domain=DOMAIN, unique_id=identity.miner_id, data={}).add_to_hass(
        hass
    )

    async def discover(_session, _network):
        return (MinerDiscoveryResult("10.0.0.2", parse_snapshot(PAYLOAD, identity)),)

    async def suggest_network():
        return "10.0.0.0/24"

    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow.async_discover_miners",
        discover,
    )
    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow.async_suggest_local_network",
        suggest_network,
    )

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_MINER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_METHOD: MINER_METHOD_DISCOVERY}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_DISCOVERY_NETWORK: "10.0.0.0/24"}
    )

    assert result["step_id"] == "miner_select"
    selector_config = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == "host"
    )
    assert "configured" in selector_config["options"][0]["label"]


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_discovery_without_results_keeps_manual_fallback(
    hass, monkeypatch
) -> None:
    async def discover(_session, _network):
        return ()

    async def suggest_network():
        return "10.0.0.0/24"

    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow.async_discover_miners",
        discover,
    )
    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow.async_suggest_local_network",
        suggest_network,
    )
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_MINER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_METHOD: MINER_METHOD_DISCOVERY}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_DISCOVERY_NETWORK: "10.0.0.0/24"}
    )

    assert result["step_id"] == "miner_no_results"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_METHOD: "manual"}
    )
    assert result["step_id"] == "miner_manual"

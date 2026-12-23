"""Dashboard backend contract tests."""

import json
from dataclasses import FrozenInstanceError, is_dataclass, replace
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL, DATA_PANELS
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager import OceanRuntimeData
from custom_components.bitcoin_home_mining_manager.adapters.axeos import parse_identity
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_IDENTITY_SOURCE,
    CONF_MINER_ID,
    CONF_MODEL,
    CONF_STABLE_HARDWARE_ID,
    DOMAIN,
)
from custom_components.bitcoin_home_mining_manager.coordinators.ocean_pool import (
    OceanAccountData,
)
from custom_components.bitcoin_home_mining_manager.frontend import (
    CARD_JS_URL,
    DASHBOARD_JS_URL,
    PANEL_URL_PATH,
    async_register_frontend,
)
from custom_components.bitcoin_home_mining_manager.models import (
    DataQuality,
    Measurement,
    MinerConnectionState,
    PoolAccount,
    PoolAccountSnapshot,
    PoolHashratePoint,
    PoolHistory,
    PoolSnapshot,
    PoolWorker,
    PoolWorkerSnapshot,
    WorkerMapping,
)
from custom_components.bitcoin_home_mining_manager.models.dashboard import (
    DashboardAlert,
    DashboardCapabilitySet,
    DashboardDataQuality,
    DashboardFleet,
    DashboardSnapshot,
    EnergyDashboardSnapshot,
    MinerDashboardSnapshot,
    NetworkDashboardSnapshot,
    PoolDashboardSnapshot,
    dashboard_json,
)
from custom_components.bitcoin_home_mining_manager.services.dashboard_snapshot import (
    build_dashboard_snapshot,
)

PAYLOAD = json.loads(
    (
        Path(__file__).parent / "fixtures" / "axeos" / "system_info_valid.json"
    ).read_text()
)


def test_dashboard_json_sterilizes_non_finite_numbers() -> None:
    assert dashboard_json(float("nan")) is None
    assert dashboard_json(Decimal("1e10000")) is None


def test_dashboard_contracts_are_typed_and_frozen() -> None:
    capability = DashboardCapabilitySet(
        True, False, True, False, True, False, True, False
    )
    contracts = (
        DashboardAlert("code", "miners", "info", "message"),
        capability,
        MinerDashboardSnapshot(
            miner_id="miner",
            manufacturer=None,
            model=None,
            firmware_family=None,
            firmware_version=None,
            connection_state="unknown",
            available=False,
            observed_at=None,
            data_age_seconds=None,
            quality=DashboardDataQuality.UNAVAILABLE,
            pool_id=None,
            worker_id=None,
            worker_mapping_status=None,
            measurements=(),
            counters=(),
            history_entities={},
            uptime_seconds=None,
            best_difficulty=None,
        ),
        PoolDashboardSnapshot(
            "ocean", "OCEAN", False, None, None, DashboardDataQuality.UNAVAILABLE, {}
        ),
        NetworkDashboardSnapshot(
            False, None, None, DashboardDataQuality.UNAVAILABLE, {}
        ),
        EnergyDashboardSnapshot(
            "Tariff", False, None, None, DashboardDataQuality.UNAVAILABLE, {}
        ),
        DashboardSnapshot(
            1,
            datetime.now(UTC),
            capability,
            DashboardFleet(
                0,
                0,
                0,
                0,
                None,
                None,
                None,
                DashboardDataQuality.UNAVAILABLE,
            ),
            (),
            (),
            (),
            (),
        ),
    )
    assert all(is_dataclass(contract) for contract in contracts)
    with pytest.raises(FrozenInstanceError):
        contracts[0].code = "other"


def _entry() -> MockConfigEntry:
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
async def test_dashboard_snapshot_is_read_only_and_private(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    snapshot = build_dashboard_snapshot(hass)
    result = snapshot.as_dict()
    encoded = json.dumps(result)

    assert result["schema_version"] == 1
    assert result["capabilities"]["read_only"] is True
    assert result["fleet"]["total"] == 1
    assert result["miners"][0]["available"] is True
    assert result["miners"][0]["history_entities"]["hashrate"].endswith("_hashrate")
    assert result["miners"][0]["history_entities"]["accepted_shares"].endswith(
        "_accepted_shares"
    )
    assert "miner.local" not in encoded
    assert "private.pool.invalid" not in encoded
    assert "wallet" not in encoded.lower()
    assert "username" not in encoded.lower()
    with pytest.raises(FrozenInstanceError):
        snapshot.schema_version = 2


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dashboard_snapshot_is_empty_without_configured_entries(hass) -> None:
    assert await async_setup_component(hass, DOMAIN, {})
    snapshot = build_dashboard_snapshot(hass)

    assert snapshot.fleet.total == 0
    assert snapshot.miners == ()
    assert snapshot.capabilities.miners_configured is False
    assert snapshot.capabilities.miners_available is False
    assert snapshot.as_dict()["network"] == []


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dashboard_counts_configured_without_data_and_does_not_duplicate(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    runtime = entry.runtime_data
    runtime.coordinator.data = None
    runtime.coordinator.last_update_success = False
    integration = hass.data[DOMAIN]
    integration.entries["duplicate-reference"] = runtime

    snapshot = build_dashboard_snapshot(hass)

    assert snapshot.capabilities.miners_configured is True
    assert snapshot.capabilities.miners_available is False
    assert snapshot.as_dict()["capabilities"]["miners"] is True
    assert snapshot.fleet.total == 1
    assert snapshot.fleet.unknown == 1
    assert len(snapshot.miners) == 1
    assert snapshot.miners[0].quality is DashboardDataQuality.UNAVAILABLE


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dashboard_preserves_offline_and_stale_distinctions(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = entry.runtime_data.coordinator
    snapshot = coordinator.data
    coordinator.async_set_updated_data(
        replace(snapshot, connection_state=MinerConnectionState.OFFLINE)
    )

    offline = build_dashboard_snapshot(hass)
    assert offline.fleet.offline == 1
    assert offline.miners[0].available is True
    assert offline.miners[0].uptime_seconds == snapshot.uptime_seconds
    assert offline.miners[0].best_difficulty == snapshot.best_difficulty
    assert offline.miners[0].data_age_seconds is not None

    coordinator.last_update_success = False
    stale = build_dashboard_snapshot(hass)
    assert stale.miners[0].quality is DashboardDataQuality.STALE
    assert stale.miners[0].available is False
    assert stale.alerts[0].code == "miners_stale"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dashboard_projects_pool_workers_without_account_secrets(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    integration = hass.data[DOMAIN]
    miner_id = entry.data[CONF_MINER_ID]
    mapping = WorkerMapping(
        miner_id=miner_id,
        pool_id="ocean",
        account_id="secret-account",
        worker_id="worker-a",
    )
    integration.mappings._storage.set_manual(mapping)
    now = datetime.now(UTC)
    measurement = Measurement(
        Decimal(1), "H/s", now, "synthetic", DataQuality.VALID, 60
    )
    history_measurement = Measurement(
        Decimal(1), "H/s", now, "synthetic", DataQuality.VALID, 604800
    )
    pool = PoolSnapshot(
        "ocean",
        "pool",
        "OCEAN",
        measurement,
        None,
        1,
        2,
        now,
    )
    worker = PoolWorkerSnapshot(
        PoolWorker(PoolAccount("ocean", "secret-account"), "worker-a"),
        observed_at=now,
        hashrates=(measurement,),
        quality=DataQuality.VALID,
        window_seconds=60,
    )
    account = PoolAccountSnapshot(
        "secret-account",
        "ocean",
        "secret-wallet",
        1,
        2,
        1,
        now,
        hashrates=(measurement,),
        active_worker_count=1,
    )
    pool_runtime = OceanRuntimeData(
        provider=object(),
        info=SimpleNamespace(data=pool, last_update_success=True),
        blocks=SimpleNamespace(data=(), last_update_success=True),
        history=SimpleNamespace(
            data=PoolHistory(
                "ocean",
                (PoolHashratePoint(history_measurement, None, now),),
                now,
            ),
            last_update_success=True,
        ),
        provider_instance_id="pool",
        mempool_entry_id="source",
        remove_update_listener=lambda: None,
        mappings=integration.mappings,
        worker_provider=None,
        account=SimpleNamespace(
            data=OceanAccountData(account, (worker,), now),
            last_update_success=True,
        ),
    )
    integration.entries["pool"] = pool_runtime

    result = build_dashboard_snapshot(hass, now=now).as_dict()
    encoded = json.dumps(result)

    assert result["miners"][0]["pool_id"] == "ocean"
    assert result["miners"][0]["worker_id"] == "worker-a"
    assert result["pools"][0]["account"]["workers"][0]["miner_id"] == miner_id
    assert "secret-account" not in encoded
    assert "secret-wallet" not in encoded
    assert "provider_instance_id" not in encoded


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dashboard_websocket_commands_and_subscription(
    hass, hass_ws_client, aioclient_mock
) -> None:
    aioclient_mock.get("http://miner.local/api/system/info", json=PAYLOAD)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({"type": f"{DOMAIN}/dashboard/get"})
    result = await client.receive_json()
    assert result["success"] is True
    assert result["result"]["miners"]

    await client.send_json_auto_id(
        {
            "type": f"{DOMAIN}/dashboard/miner",
            "miner_id": entry.data[CONF_MINER_ID],
        }
    )
    result = await client.receive_json()
    assert result["success"] is True
    assert result["result"]["miner"]["miner_id"] == entry.data[CONF_MINER_ID]

    await client.send_json_auto_id(
        {"type": f"{DOMAIN}/dashboard/miner", "miner_id": "missing"}
    )
    result = await client.receive_json()
    assert result["success"] is False
    assert result["error"]["code"] == "not_found"

    listener_count = len(entry.runtime_data.coordinator._listeners)
    await client.send_json_auto_id({"type": f"{DOMAIN}/dashboard/subscribe"})
    subscribed = await client.receive_json()
    subscription = subscribed["id"]
    assert subscribed["success"] is True
    entry.runtime_data.coordinator.async_set_updated_data(
        entry.runtime_data.coordinator.data
    )
    event = await client.receive_json()
    assert event["id"] == subscription
    assert event["type"] == "event"

    await client.send_json_auto_id(
        {
            "type": f"{DOMAIN}/dashboard/unsubscribe",
            "subscription": subscription,
        }
    )
    unsubscribed = await client.receive_json()
    assert unsubscribed["success"] is True
    assert len(entry.runtime_data.coordinator._listeners) == listener_count


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dashboard_frontend_is_global_and_idempotent(hass) -> None:
    hass.data[DATA_PANELS] = {}
    hass.data[DATA_EXTRA_MODULE_URL] = set()
    hass.http = SimpleNamespace(async_register_static_paths=AsyncMock())
    await async_register_frontend(hass)
    panel = hass.data[DATA_PANELS][PANEL_URL_PATH].config["_panel_custom"]
    assert panel["module_url"] == (DASHBOARD_JS_URL)
    assert panel["js_url"] == DASHBOARD_JS_URL
    assert CARD_JS_URL != DASHBOARD_JS_URL
    assert CARD_JS_URL in hass.data[DATA_EXTRA_MODULE_URL]

    await async_register_frontend(hass)
    assert len(hass.data[DATA_PANELS]) == len(
        {panel.frontend_url_path for panel in hass.data[DATA_PANELS].values()}
    )

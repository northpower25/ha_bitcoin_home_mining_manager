"""Coordinator classification and recovery tests."""

import json
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path

import pytest
from homeassistant.helpers.update_coordinator import UpdateFailed

from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
    parse_identity,
    parse_snapshot,
)
from custom_components.bitcoin_home_mining_manager.coordinator import (
    MinerDataUpdateCoordinator,
)
from custom_components.bitcoin_home_mining_manager.models import MinerTimeoutError
from custom_components.bitcoin_home_mining_manager.sensor import (
    DESCRIPTIONS,
    MinerSensor,
)

PAYLOAD = json.loads(
    (
        Path(__file__).parent / "fixtures" / "axeos" / "system_info_valid.json"
    ).read_text()
)
SNAPSHOT = parse_snapshot(PAYLOAD, parse_identity(PAYLOAD, "miner.local"))


class StubAdapter:
    def __init__(self) -> None:
        self.calls = 0
        self.failure = None
        self.snapshot = SNAPSHOT

    async def async_get_snapshot(self):
        self.calls += 1
        if self.failure:
            raise self.failure
        return self.snapshot


async def test_coordinator_recovers_after_timeout(hass) -> None:
    adapter = StubAdapter()
    coordinator = MinerDataUpdateCoordinator(hass, adapter, SNAPSHOT.identity.miner_id)
    adapter.failure = MinerTimeoutError("timeout")
    with pytest.raises(UpdateFailed, match="MinerTimeoutError"):
        await coordinator._async_update_data()
    assert coordinator.last_error_class == "MinerTimeoutError"

    adapter.failure = None
    assert await coordinator._async_update_data() is SNAPSHOT
    assert coordinator.last_successful_update is not None
    assert coordinator.last_error_class is None
    await coordinator.async_shutdown()


async def test_coordinator_rejects_endpoint_identity_change(hass) -> None:
    adapter = StubAdapter()
    coordinator = MinerDataUpdateCoordinator(hass, adapter, SNAPSHOT.identity.miner_id)
    adapter.snapshot = replace(
        SNAPSHOT,
        identity=parse_identity(
            {**PAYLOAD, "serialNumber": "other-device"}, "miner.local"
        ),
    )
    with pytest.raises(UpdateFailed, match="MinerIdentityConflictError"):
        await coordinator._async_update_data()


async def test_recent_snapshot_survives_short_provider_outage(hass) -> None:
    coordinator = MinerDataUpdateCoordinator(
        hass, StubAdapter(), SNAPSHOT.identity.miner_id, 5
    )
    coordinator.async_set_updated_data(SNAPSHOT)
    coordinator.last_update_success = False
    coordinator.last_successful_update = datetime.now(UTC) - timedelta(seconds=4)

    assert coordinator.has_recent_data
    assert MinerSensor(coordinator, DESCRIPTIONS[0]).available
    coordinator.last_successful_update = datetime.now(UTC) - timedelta(seconds=11)
    assert not coordinator.has_recent_data


def test_miner_entities_use_readable_hashrate_and_uptime(hass) -> None:
    coordinator = MinerDataUpdateCoordinator(
        hass,
        StubAdapter(),
        SNAPSHOT.identity.miner_id,
        5,
    )
    coordinator.async_set_updated_data(replace(SNAPSHOT, uptime_seconds=90_061))

    by_key = {description.key: description for description in DESCRIPTIONS}
    hashrate = MinerSensor(coordinator, by_key["hashrate"])
    uptime = MinerSensor(coordinator, by_key["uptime"])

    assert hashrate.native_value == Decimal("1200.5")
    assert hashrate.native_unit_of_measurement == "GH/s"
    assert uptime.native_value == 90_061
    assert uptime.native_unit_of_measurement == "s"


@pytest.mark.parametrize("interval", [0, 4, 301])
def test_invalid_polling_interval_is_rejected(hass, interval: int) -> None:
    with pytest.raises(ValueError, match="scan interval"):
        MinerDataUpdateCoordinator(
            hass, StubAdapter(), SNAPSHOT.identity.miner_id, interval
        )

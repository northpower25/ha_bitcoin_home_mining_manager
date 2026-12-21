"""Tests for normalized model contracts."""

from datetime import UTC, datetime
from decimal import Decimal

import pytest

from custom_components.bitcoin_home_mining_manager.models import (
    DataQuality,
    Measurement,
    MinerConnectionState,
    MinerIdentity,
    MinerSnapshot,
)
from custom_components.bitcoin_home_mining_manager.models.measurement import (
    convert_unit,
    measurement_from_raw,
)

NOW = datetime.now(UTC)


def test_missing_value_remains_unavailable() -> None:
    measurement = measurement_from_raw(
        None, unit="W", observed_at=NOW, source_id="power"
    )
    assert measurement.value is None
    assert measurement.quality is DataQuality.UNAVAILABLE


@pytest.mark.parametrize("value", ["nan", "inf", float("inf")])
def test_non_finite_values_are_rejected(value: object) -> None:
    with pytest.raises(ValueError):
        Measurement(Decimal(str(value)), "W", NOW, "power", DataQuality.VALID)


def test_naive_datetime_is_rejected() -> None:
    with pytest.raises(ValueError, match="timezone-aware"):
        Measurement(Decimal(1), "W", datetime.now(), "power", DataQuality.VALID)


def test_quality_and_value_are_consistent() -> None:
    with pytest.raises(ValueError):
        Measurement(None, "W", NOW, "power", DataQuality.VALID)
    with pytest.raises(ValueError):
        Measurement(Decimal(1), "W", NOW, "power", DataQuality.UNAVAILABLE)


def test_hashrate_unit_conversion() -> None:
    assert convert_unit(Decimal("2.5"), "GH/s", "H/s") == Decimal("2500000000")
    with pytest.raises(ValueError, match="unsupported"):
        convert_unit(Decimal(1), "unknown", "H/s")


def test_negative_counters_are_rejected(identity: MinerIdentity) -> None:
    with pytest.raises(ValueError, match="accepted_shares"):
        MinerSnapshot(
            identity=identity,
            connection_state=MinerConnectionState.ONLINE,
            hashrate=None,
            power=None,
            chip_temperature=None,
            vr_temperature=None,
            fan_speed=None,
            accepted_shares=-1,
            rejected_shares=None,
            uptime_seconds=None,
            active_pool=None,
            observed_at=NOW,
        )


@pytest.fixture
def identity() -> MinerIdentity:
    return MinerIdentity(
        miner_id="test-miner",
        manufacturer="Test",
        model="Miner",
        hardware_revision=None,
        firmware_family="test",
        firmware_version=None,
        stable_hardware_id="stable",
        identity_source="test",
    )

"""Fleet aggregation tests."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
    parse_identity,
    parse_snapshot,
)
from custom_components.bitcoin_home_mining_manager.services import (
    aggregate_snapshots,
)

NOW = datetime.now(UTC)


def snapshot(serial: str, hashrate: int, power: int):
    payload = {
        "deviceModel": "Bitaxe",
        "firmwareFamily": "axeos",
        "serialNumber": serial,
        "hashRate": hashrate,
        "power": power,
    }
    return parse_snapshot(payload, parse_identity(payload, "miner.local"))


def test_weighted_efficiency_uses_fleet_totals() -> None:
    first = snapshot("one", 1000, 20)
    second = snapshot("two", 2000, 30)
    summary = aggregate_snapshots(
        (first, second), max_age=timedelta(seconds=30), now=NOW
    )
    assert summary.hashrate_hs == Decimal(3000000000000)
    assert summary.power_w == Decimal(50)
    assert summary.efficiency_j_per_th == Decimal(50) * Decimal(10**12) / Decimal(
        3000_000_000_000
    )
    assert summary.total == 2
    assert summary.online == 2


def test_zero_hashrate_has_no_efficiency() -> None:
    summary = aggregate_snapshots(
        (snapshot("zero", 0, 20),),
        max_age=timedelta(seconds=30),
        now=NOW,
    )
    assert summary.efficiency_j_per_th is None


def test_efficiency_requires_paired_measurements() -> None:
    missing_power = snapshot("one", 1000, 20)
    missing_power = snapshot_with_overrides(missing_power, power=None)
    missing_hashrate = snapshot("two", 2000, 30)
    missing_hashrate = snapshot_with_overrides(missing_hashrate, hashrate=None)
    summary = aggregate_snapshots(
        (missing_power, missing_hashrate),
        max_age=timedelta(seconds=30),
        now=NOW,
    )
    assert summary.efficiency_j_per_th is None


def snapshot_with_overrides(original, **changes):
    from dataclasses import replace

    return replace(original, **changes)

"""Pure aggregation of normalized miner snapshots."""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from ..models import DataQuality, MinerConnectionState, MinerSnapshot


@dataclass(frozen=True, slots=True)
class AggregatedMiners:
    """Deterministic fleet summary."""

    total: int
    online: int
    offline: int
    unknown: int
    hashrate_hs: Decimal
    power_w: Decimal
    efficiency_j_per_th: Decimal | None
    aggregated_at: datetime
    quality: DataQuality


def aggregate_snapshots(
    snapshots: list[MinerSnapshot] | tuple[MinerSnapshot, ...],
    *,
    max_age: timedelta,
    now: datetime | None = None,
) -> AggregatedMiners:
    """Aggregate only valid, sufficiently recent normalized measurements."""
    now = (now or datetime.now(UTC)).astimezone(UTC)
    hashrate = Decimal(0)
    power = Decimal(0)
    included_hashrate = 0
    included_power = 0
    paired_count = 0
    online = sum(
        snapshot.connection_state is MinerConnectionState.ONLINE
        for snapshot in snapshots
    )
    offline = sum(
        snapshot.connection_state is MinerConnectionState.OFFLINE
        for snapshot in snapshots
    )
    unknown = len(snapshots) - online - offline
    any_stale = False

    for snapshot in snapshots:
        current = now - snapshot.observed_at <= max_age
        if not current:
            any_stale = True
            continue
        valid_hashrate = (
            snapshot.hashrate is not None
            and snapshot.hashrate.quality is DataQuality.VALID
            and snapshot.hashrate.unit == "H/s"
            and snapshot.hashrate.value is not None
        )
        valid_power = (
            snapshot.power is not None
            and snapshot.power.quality is DataQuality.VALID
            and snapshot.power.unit == "W"
            and snapshot.power.value is not None
        )
        if valid_hashrate:
            hashrate += snapshot.hashrate.value
            included_hashrate += 1
        if valid_power:
            power += snapshot.power.value
            included_power += 1
        if valid_hashrate and valid_power:
            paired_count += 1
    complete = included_hashrate == len(snapshots) and included_power == len(snapshots)
    quality = (
        DataQuality.STALE
        if any_stale
        else DataQuality.VALID
        if complete
        else DataQuality.UNAVAILABLE
    )
    efficiency = None
    if hashrate > 0 and paired_count == included_hashrate == included_power == len(
        snapshots
    ):
        efficiency = power * Decimal(1_000_000_000_000) / hashrate
    return AggregatedMiners(
        total=len(snapshots),
        online=online,
        offline=offline,
        unknown=unknown,
        hashrate_hs=hashrate,
        power_w=power,
        efficiency_j_per_th=efficiency,
        aggregated_at=now,
        quality=quality,
    )

"""Pure aggregation of energy snapshots and accounting results."""

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import UTC, datetime
from decimal import Decimal

from ..models import EnergyCostSnapshot, EnergyQuality, EnergySnapshot
from ..models.measurement import as_utc


@dataclass(frozen=True, slots=True)
class AggregatedEnergy:
    """A currency-safe fleet, site, or group energy summary."""

    scope_id: str
    observed_at: datetime
    power_w: Decimal | None
    energy_kwh: Decimal
    cost: Decimal | None
    currency: str | None
    tariff_coverage_seconds: int
    total_seconds: int
    quality: EnergyQuality
    member_count: int

    @property
    def tariff_coverage_ratio(self) -> float | None:
        """Return tariff coverage, or unknown for an empty time range."""
        if self.total_seconds <= 0:
            return None
        return self.tariff_coverage_seconds / self.total_seconds


def aggregate_energy(
    snapshots: Iterable[EnergySnapshot],
    accounting: Iterable[EnergyCostSnapshot],
    *,
    scope_id: str = "fleet",
    observed_at: datetime | None = None,
) -> AggregatedEnergy:
    """Aggregate known values without inventing missing power or currency."""
    snapshot_items = tuple(snapshots)
    accounting_items = tuple(accounting)
    observed = (
        as_utc(observed_at)
        if observed_at is not None
        else max(
            (item.observed_at for item in snapshot_items),
            default=max((item.end for item in accounting_items), default=as_utc_now()),
        )
    )
    powers = [
        item.power_w
        for item in snapshot_items
        if item.power_w is not None
        and item.quality in {EnergyQuality.VALID, EnergyQuality.ESTIMATED}
    ]
    currencies = {
        item.currency for item in accounting_items if item.currency is not None
    }
    complete_costs = all(item.cost is not None for item in accounting_items)
    cost = (
        sum(
            (item.cost for item in accounting_items if item.cost is not None),
            Decimal(0),
        )
        if accounting_items and len(currencies) == 1 and complete_costs
        else None
    )
    qualities = [item.quality for item in snapshot_items]
    qualities.extend(item.quality for item in accounting_items)
    quality = _aggregate_quality(qualities)
    if len(currencies) > 1:
        quality = EnergyQuality.CONFLICT
    members = {item.miner_id for item in snapshot_items} | {
        item.miner_id for item in accounting_items
    }
    return AggregatedEnergy(
        scope_id=scope_id,
        observed_at=observed,
        power_w=(
            sum(powers, Decimal(0))
            if snapshot_items and len(powers) == len(snapshot_items)
            else None
        ),
        energy_kwh=sum((item.energy_kwh for item in accounting_items), Decimal(0)),
        cost=cost,
        currency=next(iter(currencies)) if len(currencies) == 1 else None,
        tariff_coverage_seconds=sum(
            item.tariff_coverage_seconds for item in accounting_items
        ),
        total_seconds=sum(item.total_seconds for item in accounting_items),
        quality=quality,
        member_count=len(members),
    )


aggregate_energy_snapshots = aggregate_energy


def _aggregate_quality(qualities: list[EnergyQuality]) -> EnergyQuality:
    if not qualities:
        return EnergyQuality.UNAVAILABLE
    if EnergyQuality.CONFLICT in qualities or EnergyQuality.INVALID in qualities:
        return EnergyQuality.CONFLICT
    if EnergyQuality.UNAVAILABLE in qualities:
        return EnergyQuality.UNAVAILABLE
    if EnergyQuality.PARTIAL in qualities or EnergyQuality.STALE in qualities:
        return EnergyQuality.PARTIAL
    if EnergyQuality.ESTIMATED in qualities:
        return EnergyQuality.ESTIMATED
    return EnergyQuality.VALID


def as_utc_now() -> datetime:
    """Keep the fallback clock local to the service and explicitly UTC."""
    return datetime.now(UTC)

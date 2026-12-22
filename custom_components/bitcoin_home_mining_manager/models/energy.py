"""Immutable normalized energy measurements and accounting results."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from .energy_quality import EnergyQuality
from .measurement import as_utc, is_valid_decimal


class MeterSourceType(StrEnum):
    """Priority classes for miner energy measurement."""

    ENERGY_METER = "energy_meter"
    EXTERNAL_POWER_METER = "external_power_meter"
    MINER_POWER = "miner_power"
    MODEL_ESTIMATE = "model_estimate"


@dataclass(frozen=True, slots=True)
class EnergyCondition:
    """A future rule condition contract; no rule engine is implemented."""

    condition_id: str
    target_id: str
    measurement: str
    operator: str
    threshold: Decimal
    currency: str | None = None


@dataclass(frozen=True, slots=True)
class ConditionEvaluation:
    """One explainable future condition evaluation."""

    condition_id: str
    target_id: str
    current_value: Decimal | None
    threshold: Decimal
    quality: EnergyQuality
    evaluated_at: datetime
    matches: bool | None
    reason: str

    def __post_init__(self) -> None:
        object.__setattr__(self, "evaluated_at", as_utc(self.evaluated_at))


@dataclass(frozen=True, slots=True)
class EnergyPolicyContext:
    """Read-only context prepared for a later energy policy engine."""

    target_id: str
    tariff: str | None
    observed_at: datetime
    quality: EnergyQuality
    conditions: tuple[EnergyCondition, ...] = ()

    def __post_init__(self) -> None:
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))
        object.__setattr__(self, "conditions", tuple(self.conditions))


CALIBRATED_ENERGY_METER = MeterSourceType.ENERGY_METER
EXTERNAL_POWER_METER = MeterSourceType.EXTERNAL_POWER_METER
MINER_INTERNAL_POWER = MeterSourceType.MINER_POWER
MODEL_ESTIMATE = MeterSourceType.MODEL_ESTIMATE


def _decimal(value: Decimal, name: str) -> Decimal:
    if not is_valid_decimal(value):
        raise ValueError(f"{name} must be finite")
    return Decimal(value)


@dataclass(frozen=True, slots=True)
class PowerMeasurement:
    """An instantaneous power sample in watts."""

    miner_id: str
    power_w: Decimal
    observed_at: datetime
    source_id: str
    source_type: MeterSourceType = MeterSourceType.MINER_POWER
    quality: EnergyQuality = EnergyQuality.VALID
    valid_for_seconds: int | None = None

    def __post_init__(self) -> None:
        """Normalize and validate the measurement."""
        if not self.miner_id.strip() or not self.source_id.strip():
            raise ValueError("miner_id and source_id must not be empty")
        if self.valid_for_seconds is not None and self.valid_for_seconds <= 0:
            raise ValueError("valid_for_seconds must be positive")
        power_w = _decimal(self.power_w, "power_w")
        if power_w < 0:
            raise ValueError("power_w must not be negative")
        object.__setattr__(self, "power_w", power_w)
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))


@dataclass(frozen=True, slots=True)
class EnergyMeasurement:
    """A cumulative energy reading in kWh."""

    miner_id: str
    energy_kwh: Decimal
    observed_at: datetime
    source_id: str
    quality: EnergyQuality = EnergyQuality.VALID
    period_start: datetime | None = None

    def __post_init__(self) -> None:
        """Normalize and validate the reading."""
        if not self.miner_id.strip() or not self.source_id.strip():
            raise ValueError("miner_id and source_id must not be empty")
        energy_kwh = _decimal(self.energy_kwh, "energy_kwh")
        if energy_kwh < 0:
            raise ValueError("energy_kwh must not be negative")
        object.__setattr__(self, "energy_kwh", energy_kwh)
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))
        if self.period_start is not None:
            period_start = as_utc(self.period_start)
            if period_start > self.observed_at:
                raise ValueError("period_start cannot be after observed_at")
            object.__setattr__(self, "period_start", period_start)


@dataclass(frozen=True, slots=True)
class MinerEnergyAssignment:
    """Primary energy source assignment for one miner."""

    miner_id: str
    source_id: str
    source_type: MeterSourceType
    priority: int = 0
    calibrated: bool = False
    allocation_ratio: Decimal = Decimal(1)
    enabled: bool = True

    def __post_init__(self) -> None:
        """Validate selection metadata."""
        if not self.miner_id.strip() or not self.source_id.strip():
            raise ValueError("miner_id and source_id must not be empty")
        ratio = _decimal(self.allocation_ratio, "allocation_ratio")
        if ratio <= 0 or ratio > 1:
            raise ValueError(
                "allocation_ratio must be greater than zero and at most one"
            )
        object.__setattr__(self, "allocation_ratio", ratio)

    @property
    def selection_priority(self) -> tuple[int, int, str]:
        """Return deterministic source ranking."""
        source_rank = (
            0
            if self.source_type is MeterSourceType.ENERGY_METER and self.calibrated
            else 1
            if self.source_type is MeterSourceType.EXTERNAL_POWER_METER
            else 2
            if self.source_type is MeterSourceType.MINER_POWER
            else 3
            if self.source_type is MeterSourceType.MODEL_ESTIMATE
            else 4
        )
        return source_rank, -self.priority, self.source_id


@dataclass(frozen=True, slots=True)
class EnergySnapshot:
    """Energy observations for a miner at one instant."""

    miner_id: str
    observed_at: datetime
    power_w: Decimal | None = None
    energy_kwh: Decimal | None = None
    quality: EnergyQuality = EnergyQuality.UNAVAILABLE
    source_id: str | None = None

    def __post_init__(self) -> None:
        """Normalize and retain unknown as distinct from zero."""
        if not self.miner_id.strip():
            raise ValueError("miner_id must not be empty")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))
        if self.power_w is not None:
            power_w = _decimal(self.power_w, "power_w")
            if power_w < 0:
                raise ValueError("power_w must not be negative")
            object.__setattr__(self, "power_w", power_w)
        if self.energy_kwh is not None:
            energy_kwh = _decimal(self.energy_kwh, "energy_kwh")
            if energy_kwh < 0:
                raise ValueError("energy_kwh must not be negative")
            object.__setattr__(self, "energy_kwh", energy_kwh)


@dataclass(frozen=True, slots=True)
class EnergyAccountingInterval:
    """An idempotency-safe accounting segment."""

    miner_id: str
    start: datetime
    end: datetime
    energy_kwh: Decimal
    price_per_kwh: Decimal | None
    cost: Decimal | None
    currency: str | None
    quality: EnergyQuality = EnergyQuality.VALID
    tariff_id: str | None = None
    source_id: str | None = None

    def __post_init__(self) -> None:
        """Validate the accounting segment."""
        start = as_utc(self.start)
        end = as_utc(self.end)
        if end <= start:
            raise ValueError("end must be after start")
        energy = _decimal(self.energy_kwh, "energy_kwh")
        if energy < 0:
            raise ValueError("energy_kwh must not be negative")
        price = (
            _decimal(self.price_per_kwh, "price_per_kwh")
            if self.price_per_kwh is not None
            else None
        )
        cost = _decimal(self.cost, "cost") if self.cost is not None else None
        object.__setattr__(self, "start", start)
        object.__setattr__(self, "end", end)
        object.__setattr__(self, "energy_kwh", energy)
        object.__setattr__(self, "price_per_kwh", price)
        object.__setattr__(self, "cost", cost)

    @property
    def duration_seconds(self) -> int:
        """Return the exact integer duration when possible."""
        return int((self.end - self.start).total_seconds())


@dataclass(frozen=True, slots=True)
class EnergyCostSnapshot:
    """Aggregated energy and optional cost for a closed range."""

    miner_id: str
    start: datetime
    end: datetime
    energy_kwh: Decimal
    cost: Decimal | None
    currency: str | None
    intervals: tuple[EnergyAccountingInterval, ...]
    quality: EnergyQuality
    tariff_coverage_seconds: int
    total_seconds: int

    def __post_init__(self) -> None:
        """Freeze and normalize the accounting result."""
        start = as_utc(self.start)
        end = as_utc(self.end)
        if end < start:
            raise ValueError("end cannot be before start")
        object.__setattr__(self, "start", start)
        object.__setattr__(self, "end", end)
        object.__setattr__(self, "energy_kwh", _decimal(self.energy_kwh, "energy_kwh"))
        if self.cost is not None:
            object.__setattr__(self, "cost", _decimal(self.cost, "cost"))
        object.__setattr__(self, "intervals", tuple(self.intervals))

    @property
    def complete(self) -> bool:
        """Return whether all requested time was accounted and priced."""
        return (
            self.quality in {EnergyQuality.VALID, EnergyQuality.ESTIMATED}
            and self.tariff_coverage_seconds == self.total_seconds
            and self.cost is not None
        )

"""Immutable measurement values and unit conversion helpers."""

from dataclasses import dataclass
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from enum import StrEnum
from math import isfinite


class DataQuality(StrEnum):
    """Quality of a normalized measurement."""

    VALID = "valid"
    STALE = "stale"
    ESTIMATED = "estimated"
    UNAVAILABLE = "unavailable"
    INVALID = "invalid"


@dataclass(frozen=True, slots=True)
class Measurement:
    """A timestamped value normalized to a canonical unit."""

    value: Decimal | None
    unit: str
    observed_at: datetime
    source_id: str
    quality: DataQuality
    window_seconds: int | None = None

    def __post_init__(self) -> None:
        """Validate the measurement contract."""
        if not self.unit.strip():
            raise ValueError("unit must not be empty")
        if not self.source_id.strip():
            raise ValueError("source_id must not be empty")
        if self.observed_at.tzinfo is None or self.observed_at.utcoffset() is None:
            raise ValueError("observed_at must be timezone-aware")
        if self.window_seconds is not None and self.window_seconds <= 0:
            raise ValueError("window_seconds must be positive")
        if self.value is not None and not is_valid_decimal(self.value):
            raise ValueError("value must be finite")
        if self.value is None and self.quality in {
            DataQuality.VALID,
            DataQuality.ESTIMATED,
        }:
            raise ValueError("quality requires a numeric value")
        if self.value is not None and self.quality in {
            DataQuality.UNAVAILABLE,
            DataQuality.INVALID,
        }:
            raise ValueError("unavailable or invalid measurements need no value")


def as_utc(value: datetime) -> datetime:
    """Return an aware datetime in UTC."""
    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("datetime must be timezone-aware")
    return value.astimezone(UTC)


def is_valid_decimal(value: object) -> bool:
    """Return whether a value can represent a finite decimal."""
    if isinstance(value, bool):
        return False
    try:
        number = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        return False
    return number.is_finite() and isfinite(float(number))


_HASHRATE_FACTORS = {
    "H/s": Decimal(1),
    "kH/s": Decimal(1_000),
    "MH/s": Decimal(1_000_000),
    "GH/s": Decimal(1_000_000_000),
    "TH/s": Decimal(1_000_000_000_000),
}
_POWER_FACTORS = {"W": Decimal(1), "kW": Decimal(1_000)}


def convert_unit(value: Decimal, from_unit: str, to_unit: str) -> Decimal:
    """Convert supported power or hashrate units without guessing."""
    factors = (
        _HASHRATE_FACTORS
        if from_unit in _HASHRATE_FACTORS and to_unit in _HASHRATE_FACTORS
        else _POWER_FACTORS
        if from_unit in _POWER_FACTORS and to_unit in _POWER_FACTORS
        else None
    )
    if factors is None:
        raise ValueError(f"unsupported unit conversion: {from_unit} to {to_unit}")
    return value * factors[from_unit] / factors[to_unit]


def measurement_from_raw(
    value: object,
    *,
    unit: str,
    observed_at: datetime,
    source_id: str,
    window_seconds: int | None = None,
) -> Measurement:
    """Normalize a raw numeric value while preserving missing data."""
    quality = DataQuality.VALID
    number: Decimal | None = None
    if value is None or value == "":
        quality = DataQuality.UNAVAILABLE
    elif not is_valid_decimal(value):
        quality = DataQuality.INVALID
    else:
        number = Decimal(str(value))
    return Measurement(
        value=number,
        unit=unit,
        observed_at=as_utc(observed_at),
        source_id=source_id,
        quality=quality,
        window_seconds=window_seconds,
    )

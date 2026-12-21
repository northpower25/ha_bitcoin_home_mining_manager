"""Immutable quality and coverage values for energy calculations."""

from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum

from .measurement import DataQuality, as_utc


class EnergyQuality(StrEnum):
    """Quality of a computed energy result."""

    VALID = "valid"
    PARTIAL = "partial"
    STALE = "stale"
    ESTIMATED = "estimated"
    UNAVAILABLE = "unavailable"
    INVALID = "invalid"
    CONFLICT = "conflict"

    @classmethod
    def from_data_quality(cls, quality: DataQuality) -> "EnergyQuality":
        """Translate the shared measurement quality."""
        return cls(quality.value)


@dataclass(frozen=True, slots=True)
class TariffCoverage:
    """Half-open time coverage supplied by tariff prices."""

    start: datetime
    end: datetime
    covered_seconds: int
    total_seconds: int
    missing_intervals: tuple[tuple[datetime, datetime], ...] = ()
    overlapping_intervals: tuple[tuple[datetime, datetime], ...] = ()

    def __post_init__(self) -> None:
        """Normalize times and ensure coverage is representable."""
        start = as_utc(self.start)
        end = as_utc(self.end)
        if end <= start:
            raise ValueError("end must be after start")
        if self.covered_seconds < 0 or self.total_seconds <= 0:
            raise ValueError("coverage seconds must be non-negative")
        if self.covered_seconds > self.total_seconds:
            raise ValueError("covered seconds cannot exceed total seconds")
        object.__setattr__(self, "start", start)
        object.__setattr__(self, "end", end)
        missing = tuple(
            (as_utc(left), as_utc(right)) for left, right in self.missing_intervals
        )
        overlapping = tuple(
            (as_utc(left), as_utc(right)) for left, right in self.overlapping_intervals
        )
        if any(right <= left for left, right in (*missing, *overlapping)):
            raise ValueError("coverage ranges must be non-empty")
        object.__setattr__(self, "missing_intervals", missing)
        object.__setattr__(self, "overlapping_intervals", overlapping)

    @property
    def is_complete(self) -> bool:
        """Return whether the requested range has exactly one price throughout."""
        return (
            self.covered_seconds == self.total_seconds
            and not self.missing_intervals
            and not self.overlapping_intervals
        )

    @property
    def coverage_ratio(self) -> float:
        """Return the covered fraction as a presentation-oriented float."""
        return self.covered_seconds / self.total_seconds

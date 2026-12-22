"""Pure operations on half-open tariff intervals."""

from collections.abc import Iterable
from datetime import datetime

from ..models import TariffCoverage, TariffInterval
from ..models.measurement import as_utc


def normalize_tariff_intervals(
    intervals: Iterable[TariffInterval],
) -> tuple[TariffInterval, ...]:
    """Return intervals in deterministic UTC order without merging data."""
    return tuple(
        sorted(
            intervals,
            key=lambda item: (
                item.start,
                item.end,
                item.currency,
                item.price_per_kwh,
                item.is_forecast,
            ),
        )
    )


def interval_at(
    intervals: Iterable[TariffInterval], at: datetime
) -> TariffInterval | None:
    """Return the sole applicable interval, never choosing an overlap."""
    instant = as_utc(at)
    matches = [interval for interval in intervals if interval.contains(instant)]
    if len(matches) != 1:
        return None
    return matches[0]


def detect_interval_gaps_and_overlaps(
    intervals: Iterable[TariffInterval], start: datetime, end: datetime
) -> tuple[
    tuple[tuple[datetime, datetime], ...],
    tuple[tuple[datetime, datetime], ...],
]:
    """Return uncovered and multiply-covered ranges clipped to a request."""
    range_start = as_utc(start)
    range_end = as_utc(end)
    if range_end <= range_start:
        raise ValueError("end must be after start")
    clipped = normalize_tariff_intervals(
        TariffInterval(
            max(item.start, range_start),
            min(item.end, range_end),
            item.price_per_kwh,
            item.currency,
            item.is_forecast,
        )
        for item in intervals
        if item.end > range_start and item.start < range_end
    )
    boundaries = sorted(
        {range_start, range_end}
        | {item.start for item in clipped}
        | {item.end for item in clipped}
    )
    gaps: list[tuple[datetime, datetime]] = []
    overlaps: list[tuple[datetime, datetime]] = []
    for left, right in zip(boundaries, boundaries[1:], strict=False):
        count = sum(item.start <= left and right <= item.end for item in clipped)
        if count == 0:
            gaps.append((left, right))
        elif count > 1:
            overlaps.append((left, right))
    return _coalesce(gaps), _coalesce(overlaps)


def tariff_coverage(
    intervals: Iterable[TariffInterval], start: datetime, end: datetime
) -> TariffCoverage:
    """Measure uniquely covered tariff time within a half-open range."""
    gaps, overlaps = detect_interval_gaps_and_overlaps(intervals, start, end)
    range_start = as_utc(start)
    range_end = as_utc(end)
    total = int((range_end - range_start).total_seconds())
    invalid = sum(
        int((right - left).total_seconds()) for left, right in gaps + overlaps
    )
    return TariffCoverage(
        start=range_start,
        end=range_end,
        covered_seconds=max(0, total - invalid),
        total_seconds=total,
        missing_intervals=gaps,
        overlapping_intervals=overlaps,
    )


def split_tariff_interval(
    start: datetime,
    end: datetime,
    intervals: Iterable[TariffInterval],
) -> tuple[tuple[datetime, datetime, TariffInterval], ...]:
    """Split a range at tariff boundaries, excluding gaps and overlaps."""
    range_start = as_utc(start)
    range_end = as_utc(end)
    if range_end <= range_start:
        raise ValueError("end must be after start")
    candidates = normalize_tariff_intervals(intervals)
    boundaries = sorted(
        {range_start, range_end}
        | {
            point
            for item in candidates
            for point in (item.start, item.end)
            if range_start < point < range_end
        }
    )
    result: list[tuple[datetime, datetime, TariffInterval]] = []
    for left, right in zip(boundaries, boundaries[1:], strict=False):
        matches = [
            item for item in candidates if item.start <= left and right <= item.end
        ]
        if len(matches) == 1:
            result.append((left, right, matches[0]))
    return tuple(result)


split_tariff_intervals = split_tariff_interval


def partition_tariff_intervals(
    intervals: Iterable[TariffInterval],
) -> tuple[tuple[TariffInterval, ...], tuple[TariffInterval, ...]]:
    """Separate historical prices from future forecasts."""
    actual: list[TariffInterval] = []
    forecast: list[TariffInterval] = []
    for interval in normalize_tariff_intervals(intervals):
        (forecast if interval.is_forecast else actual).append(interval)
    return tuple(actual), tuple(forecast)


split_actual_and_forecast = partition_tariff_intervals


def _coalesce(
    ranges: Iterable[tuple[datetime, datetime]],
) -> tuple[tuple[datetime, datetime], ...]:
    result: list[tuple[datetime, datetime]] = []
    for left, right in ranges:
        if result and result[-1][1] == left:
            result[-1] = (result[-1][0], right)
        else:
            result.append((left, right))
    return tuple(result)

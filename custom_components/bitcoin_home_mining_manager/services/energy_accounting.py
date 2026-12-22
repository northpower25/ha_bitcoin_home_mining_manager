"""Gap-aware deterministic energy and cost accounting."""

from collections.abc import Iterable
from datetime import datetime, timedelta
from decimal import Decimal

from ..models import (
    EnergyAccountingInterval,
    EnergyCostSnapshot,
    EnergyQuality,
    PowerMeasurement,
    TariffInterval,
)
from ..models.measurement import as_utc
from .tariff_intervals import split_tariff_interval


def account_power_energy(
    miner_id: str,
    measurements: Iterable[PowerMeasurement],
    tariff_intervals: Iterable[TariffInterval],
    start: datetime,
    end: datetime,
    *,
    max_sample_age: timedelta | None = None,
) -> EnergyCostSnapshot:
    """Integrate power over bounded sample validity, excluding stale carryover."""
    range_start = as_utc(start)
    range_end = as_utc(end)
    if range_end <= range_start:
        raise ValueError("end must be after start")
    prices = tuple(tariff_intervals)
    ordered = sorted(
        (item for item in measurements if item.miner_id == miner_id),
        key=lambda item: (item.observed_at, item.source_id),
    )
    segments = _power_segments(ordered, range_start, range_end, max_sample_age)

    intervals: list[EnergyAccountingInterval] = []
    for segment_start, segment_end, measurement in segments:
        pieces = split_tariff_interval(segment_start, segment_end, prices)
        boundaries = sorted(
            {segment_start, segment_end}
            | {piece_start for piece_start, _, _ in pieces}
            | {piece_end for _, piece_end, _ in pieces}
        )
        for piece_start, piece_end in zip(boundaries, boundaries[1:], strict=False):
            tariff = next(
                (
                    candidate
                    for left, right, candidate in pieces
                    if left <= piece_start and piece_end <= right
                ),
                None,
            )
            energy = (
                measurement.power_w
                * Decimal(str((piece_end - piece_start).total_seconds()))
                / Decimal(3_600_000)
            )
            intervals.append(
                EnergyAccountingInterval(
                    miner_id=miner_id,
                    start=piece_start,
                    end=piece_end,
                    energy_kwh=energy,
                    price_per_kwh=(
                        tariff.price_per_kwh if tariff is not None else None
                    ),
                    cost=(
                        energy * tariff.price_per_kwh if tariff is not None else None
                    ),
                    currency=tariff.currency if tariff is not None else None,
                    quality=(
                        measurement.quality
                        if tariff is not None
                        else EnergyQuality.PARTIAL
                    ),
                    tariff_id=None,
                    source_id=measurement.source_id,
                )
            )

    energy = sum((item.energy_kwh for item in intervals), Decimal(0))
    priced_seconds = sum(
        item.duration_seconds for item in intervals if item.price_per_kwh is not None
    )
    measured_seconds = sum(
        int((segment_end - segment_start).total_seconds())
        for segment_start, segment_end, _ in _coalesce_segments(segments)
    )
    total_seconds = int((range_end - range_start).total_seconds())
    currencies = {item.currency for item in intervals if item.currency is not None}
    cost = (
        sum((item.cost for item in intervals if item.cost is not None), Decimal(0))
        if currencies and len(currencies) == 1 and priced_seconds == measured_seconds
        else None
    )
    quality = (
        EnergyQuality.VALID
        if measured_seconds == total_seconds
        and priced_seconds == total_seconds
        and len(currencies) == 1
        else EnergyQuality.PARTIAL
        if measured_seconds or priced_seconds
        else EnergyQuality.UNAVAILABLE
    )
    return EnergyCostSnapshot(
        miner_id=miner_id,
        start=range_start,
        end=range_end,
        energy_kwh=energy,
        cost=cost,
        currency=next(iter(currencies)) if len(currencies) == 1 else None,
        intervals=tuple(intervals),
        quality=quality,
        tariff_coverage_seconds=priced_seconds,
        total_seconds=total_seconds,
    )


calculate_energy_cost = account_power_energy
account_energy = account_power_energy


def _coalesce_segments(
    segments: Iterable[tuple[datetime, datetime, PowerMeasurement]],
) -> tuple[tuple[datetime, datetime, PowerMeasurement], ...]:
    result: list[tuple[datetime, datetime, PowerMeasurement]] = []
    for start, end, measurement in segments:
        if result and start <= result[-1][1]:
            previous_start, previous_end, previous_measurement = result[-1]
            result[-1] = (
                previous_start,
                max(previous_end, end),
                previous_measurement,
            )
        else:
            result.append((start, end, measurement))
    return tuple(result)


def _power_segments(
    ordered: list[PowerMeasurement],
    start: datetime,
    end: datetime,
    max_sample_age: timedelta | None,
) -> tuple[tuple[datetime, datetime, PowerMeasurement], ...]:
    valid: list[tuple[datetime, datetime, PowerMeasurement]] = []
    for index, measurement in enumerate(ordered):
        if measurement.quality in {EnergyQuality.UNAVAILABLE, EnergyQuality.INVALID}:
            continue
        expiry = (
            measurement.observed_at + timedelta(seconds=measurement.valid_for_seconds)
            if measurement.valid_for_seconds is not None
            else measurement.observed_at + max_sample_age
            if max_sample_age is not None
            else ordered[index + 1].observed_at
            if index + 1 < len(ordered)
            else measurement.observed_at
        )
        left = max(start, measurement.observed_at)
        right = min(end, expiry)
        if right > left:
            valid.append((left, right, measurement))

    boundaries = sorted(
        {start, end} | {left for left, _, _ in valid} | {right for _, right, _ in valid}
    )
    result: list[tuple[datetime, datetime, PowerMeasurement]] = []
    for left, right in zip(boundaries, boundaries[1:], strict=False):
        candidates = [
            item
            for segment_start, segment_end, item in valid
            if segment_start <= left and right <= segment_end
        ]
        if not candidates:
            continue
        measurement = max(
            candidates, key=lambda item: (item.observed_at, item.source_id)
        )
        if result and result[-1][1] == left and result[-1][2] == measurement:
            result[-1] = (result[-1][0], right, measurement)
        else:
            result.append((left, right, measurement))
    return tuple(result)

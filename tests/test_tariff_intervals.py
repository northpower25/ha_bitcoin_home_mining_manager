"""Tests for half-open tariff interval operations."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest

from custom_components.bitcoin_home_mining_manager.models import TariffInterval
from custom_components.bitcoin_home_mining_manager.services.tariff_intervals import (
    detect_interval_gaps_and_overlaps,
    interval_at,
    split_tariff_interval,
    tariff_coverage,
)

START = datetime(2026, 1, 1, tzinfo=UTC)


def _interval(minutes: int, until: int, price: str) -> TariffInterval:
    return TariffInterval(
        START + timedelta(minutes=minutes),
        START + timedelta(minutes=until),
        Decimal(price),
        "EUR",
    )


def test_intervals_are_half_open_at_boundaries() -> None:
    first = _interval(0, 30, "0.20")
    second = _interval(30, 60, "0.40")

    assert interval_at((first, second), START + timedelta(minutes=30)) == second
    assert interval_at((first, second), START + timedelta(minutes=60)) is None


def test_split_excludes_gaps_and_detects_overlap() -> None:
    first = _interval(0, 25, "0.20")
    second = _interval(20, 40, "0.30")
    third = _interval(50, 60, "0.40")

    gaps, overlaps = detect_interval_gaps_and_overlaps(
        (first, second, third), START, START + timedelta(minutes=60)
    )
    pieces = split_tariff_interval(
        START, START + timedelta(minutes=60), (first, second, third)
    )

    assert gaps == ((START + timedelta(minutes=40), START + timedelta(minutes=50)),)
    assert overlaps == ((START + timedelta(minutes=20), START + timedelta(minutes=25)),)
    assert sum((end - begin).total_seconds() for begin, end, _ in pieces) == 2700


def test_coverage_reports_uniquely_priced_time() -> None:
    coverage = tariff_coverage(
        (_interval(0, 20, "0.20"), _interval(30, 60, "0.30")),
        START,
        START + timedelta(minutes=60),
    )

    assert coverage.covered_seconds == 3000
    assert coverage.total_seconds == 3600
    assert coverage.missing_intervals == (
        (START + timedelta(minutes=20), START + timedelta(minutes=30)),
    )
    assert not coverage.is_complete


def test_invalid_interval_and_range_are_rejected() -> None:
    with pytest.raises(ValueError):
        _interval(30, 30, "0.20")
    with pytest.raises(ValueError):
        tariff_coverage((), START, START)

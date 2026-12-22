"""Tests for deterministic, gap-aware energy accounting."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from custom_components.bitcoin_home_mining_manager.models import (
    EnergyQuality,
    PowerMeasurement,
    TariffInterval,
)
from custom_components.bitcoin_home_mining_manager.services.energy_accounting import (
    account_power_energy,
)

START = datetime(2026, 1, 1, tzinfo=UTC)


def test_accounting_splits_energy_at_tariff_boundary() -> None:
    result = account_power_energy(
        "miner-1",
        (
            PowerMeasurement(
                "miner-1",
                Decimal(1000),
                START,
                "sensor.power",
                valid_for_seconds=3600,
            ),
        ),
        (
            TariffInterval(
                START,
                START + timedelta(minutes=30),
                Decimal("0.20"),
                "EUR",
            ),
            TariffInterval(
                START + timedelta(minutes=30),
                START + timedelta(hours=1),
                Decimal("0.40"),
                "EUR",
            ),
        ),
        START,
        START + timedelta(hours=1),
    )

    assert result.energy_kwh == Decimal(1)
    assert result.cost == Decimal("0.300000000000")
    assert result.tariff_coverage_seconds == 3600
    assert result.quality is EnergyQuality.VALID


def test_tariff_gap_preserves_energy_but_not_missing_cost() -> None:
    result = account_power_energy(
        "miner-1",
        (
            PowerMeasurement(
                "miner-1",
                Decimal(1000),
                START,
                "sensor.power",
                valid_for_seconds=3600,
            ),
        ),
        (
            TariffInterval(
                START,
                START + timedelta(minutes=30),
                Decimal("0.20"),
                "EUR",
            ),
        ),
        START,
        START + timedelta(hours=1),
    )

    assert result.energy_kwh == Decimal(1)
    assert result.cost is None
    assert result.tariff_coverage_seconds == 1800
    assert result.quality is EnergyQuality.PARTIAL
    assert result.intervals[1].price_per_kwh is None


def test_stale_power_is_not_carried_beyond_max_age() -> None:
    result = account_power_energy(
        "miner-1",
        (PowerMeasurement("miner-1", Decimal(1000), START, "sensor.power"),),
        (
            TariffInterval(
                START,
                START + timedelta(hours=1),
                Decimal("0.20"),
                "EUR",
            ),
        ),
        START,
        START + timedelta(hours=1),
        max_sample_age=timedelta(minutes=15),
    )

    assert result.energy_kwh == Decimal("0.25")
    assert result.tariff_coverage_seconds == 900
    assert result.quality is EnergyQuality.PARTIAL


def test_newer_sample_prevents_double_counting_overlapping_validity() -> None:
    result = account_power_energy(
        "miner-1",
        (
            PowerMeasurement(
                "miner-1",
                Decimal(1000),
                START,
                "sensor.power",
                valid_for_seconds=3600,
            ),
            PowerMeasurement(
                "miner-1",
                Decimal(2000),
                START + timedelta(minutes=30),
                "sensor.power",
                valid_for_seconds=1800,
            ),
        ),
        (
            TariffInterval(
                START,
                START + timedelta(hours=1),
                Decimal("0.20"),
                "EUR",
            ),
        ),
        START,
        START + timedelta(hours=1),
    )

    assert result.energy_kwh == Decimal("1.5")


def test_negative_tariff_produces_negative_cost() -> None:
    result = account_power_energy(
        "miner-1",
        (
            PowerMeasurement(
                "miner-1",
                Decimal(500),
                START,
                "sensor.power",
                valid_for_seconds=3600,
            ),
        ),
        (
            TariffInterval(
                START,
                START + timedelta(hours=1),
                Decimal("-0.10"),
                "EUR",
            ),
        ),
        START,
        START + timedelta(hours=1),
    )

    assert result.energy_kwh == Decimal("0.5")
    assert result.cost == Decimal("-0.050")

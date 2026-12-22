"""Tests for currency-safe energy aggregation."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from custom_components.bitcoin_home_mining_manager.models import (
    EnergyCostSnapshot,
    EnergyQuality,
    EnergySnapshot,
    MeterSourceType,
    MinerEnergyAssignment,
)
from custom_components.bitcoin_home_mining_manager.services.energy_aggregation import (
    aggregate_energy,
)
from custom_components.bitcoin_home_mining_manager.services.meter_selection import (
    select_energy_meter,
)

NOW = datetime(2026, 1, 1, 12, tzinfo=UTC)


def _account(miner: str, currency: str, cost: str) -> EnergyCostSnapshot:
    return EnergyCostSnapshot(
        miner_id=miner,
        start=NOW - timedelta(hours=1),
        end=NOW,
        energy_kwh=Decimal("0.5"),
        cost=Decimal(cost),
        currency=currency,
        intervals=(),
        quality=EnergyQuality.VALID,
        tariff_coverage_seconds=3600,
        total_seconds=3600,
    )


def test_aggregates_power_energy_and_cost_for_one_currency() -> None:
    result = aggregate_energy(
        (
            EnergySnapshot(
                "one", NOW, power_w=Decimal(100), quality=EnergyQuality.VALID
            ),
            EnergySnapshot(
                "two", NOW, power_w=Decimal(200), quality=EnergyQuality.VALID
            ),
        ),
        (_account("one", "EUR", "0.1"), _account("two", "EUR", "0.2")),
    )

    assert result.power_w == Decimal(300)
    assert result.energy_kwh == Decimal(1)
    assert result.cost == Decimal("0.3")
    assert result.currency == "EUR"
    assert result.tariff_coverage_ratio == 1
    assert result.quality is EnergyQuality.VALID


def test_mixed_currencies_keep_cost_unknown() -> None:
    result = aggregate_energy(
        (),
        (_account("one", "EUR", "0.1"), _account("two", "USD", "0.2")),
    )

    assert result.energy_kwh == Decimal(1)
    assert result.cost is None
    assert result.currency is None
    assert result.quality is EnergyQuality.CONFLICT


def test_missing_power_does_not_become_zero() -> None:
    result = aggregate_energy(
        (
            EnergySnapshot(
                "one", NOW, power_w=Decimal(100), quality=EnergyQuality.VALID
            ),
            EnergySnapshot("two", NOW, quality=EnergyQuality.UNAVAILABLE),
        ),
        (),
    )

    assert result.power_w is None
    assert result.quality is EnergyQuality.UNAVAILABLE


def test_meter_selection_never_chooses_two_sources() -> None:
    selected = select_energy_meter(
        "one",
        (
            MinerEnergyAssignment(
                "one",
                "model",
                MeterSourceType.MODEL_ESTIMATE,
            ),
            MinerEnergyAssignment(
                "one",
                "internal",
                MeterSourceType.MINER_POWER,
            ),
            MinerEnergyAssignment(
                "one",
                "calibrated",
                MeterSourceType.ENERGY_METER,
                calibrated=True,
            ),
        ),
    )

    assert selected is not None
    assert selected.source_id == "calibrated"

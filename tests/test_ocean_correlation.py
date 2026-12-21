"""Conservative OCEAN correlation tests."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from custom_components.bitcoin_home_mining_manager.models import (
    DataQuality,
    Measurement,
    PoolCorrelationClassification,
)
from custom_components.bitcoin_home_mining_manager.services.pool_correlation import (
    correlate_hashrates,
    correlate_observations,
)

NOW = datetime(2025, 1, 1, tzinfo=UTC)


def measurement(value, observed_at=NOW, window_seconds=300) -> Measurement:
    return Measurement(
        value=Decimal(value),
        unit="H/s",
        observed_at=observed_at,
        source_id="synthetic",
        quality=DataQuality.VALID,
        window_seconds=window_seconds,
    )


def test_compatible_fresh_measurements_match() -> None:
    result = correlate_hashrates(
        measurement("100"), measurement("105"), observed_at=NOW
    )

    assert result.classification is PoolCorrelationClassification.MATCHED


def test_single_deviation_never_alarms() -> None:
    result = correlate_hashrates(measurement("100"), measurement("50"), observed_at=NOW)

    assert result.classification is PoolCorrelationClassification.INSUFFICIENT_DATA
    assert not result.is_alarm


def test_two_deviations_are_required_for_divergence() -> None:
    result = correlate_observations(
        (
            (measurement("100"), measurement("50")),
            (measurement("100"), measurement("40")),
        ),
        observed_at=NOW,
    )

    assert result.classification is PoolCorrelationClassification.DIVERGENT
    assert result.is_alarm


def test_stale_and_incompatible_windows_are_not_alarming() -> None:
    stale = correlate_hashrates(
        measurement("100", NOW - timedelta(minutes=11)),
        measurement("100"),
        observed_at=NOW,
    )
    incompatible = correlate_hashrates(
        measurement("100", window_seconds=300),
        measurement("100", window_seconds=600),
        observed_at=NOW,
    )

    assert stale.classification is PoolCorrelationClassification.STALE
    assert (
        incompatible.classification is PoolCorrelationClassification.INCOMPATIBLE_WINDOW
    )


def test_duplicate_observation_does_not_count_as_corroboration() -> None:
    observation = (measurement("100"), measurement("50"))

    result = correlate_observations(
        (observation, observation),
        observed_at=NOW,
    )

    assert result.classification is PoolCorrelationClassification.WARMING_UP
    assert not result.is_alarm

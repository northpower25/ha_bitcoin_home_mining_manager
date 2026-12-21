"""Conservative pure functions for miner/pool hashrate correlation."""

from datetime import datetime
from decimal import Decimal

from ..models.measurement import DataQuality, Measurement, as_utc
from ..models.miner import MinerConnectionState, MinerSnapshot
from ..models.pool_correlation import PoolCorrelation, PoolCorrelationClassification
from ..models.pool_worker import PoolWorkerSnapshot
from ..models.worker_mapping import WorkerMapping, WorkerMappingStatus


def correlate_hashrates(
    local: Measurement,
    pool: Measurement,
    *,
    observed_at: datetime,
    mapping: WorkerMapping | None = None,
    maximum_age_seconds: int = 600,
    tolerance_percent: Decimal = Decimal("20"),
    prior_confirmed_deviations: int = 0,
) -> PoolCorrelation:
    """Compare one fresh compatible pair without alarming on one deviation."""
    now = _aware(observed_at, "observed_at")
    if maximum_age_seconds <= 0:
        raise ValueError("maximum_age_seconds must be positive")
    if tolerance_percent < 0:
        raise ValueError("tolerance_percent must be non-negative")
    if (
        local.window_seconds is None
        or pool.window_seconds is None
        or local.window_seconds != pool.window_seconds
        or local.unit != pool.unit
    ):
        return _result(
            PoolCorrelationClassification.INCOMPATIBLE_WINDOW,
            now,
            mapping,
            reason="measurements do not use the same explicit unit and window",
        )
    if any(
        value.observed_at > now
        or (now - value.observed_at).total_seconds() > maximum_age_seconds
        for value in (local, pool)
    ):
        return _result(
            PoolCorrelationClassification.STALE,
            now,
            mapping,
            reason="one or more measurements are stale",
        )
    if (
        local.value is None
        or pool.value is None
        or local.quality is not DataQuality.VALID
        or pool.quality is not DataQuality.VALID
        or local.value < 0
        or pool.value < 0
    ):
        return _result(
            PoolCorrelationClassification.INSUFFICIENT_DATA,
            now,
            mapping,
            reason="one or more measurements are unavailable or invalid",
        )
    difference = _relative_difference(local.value, pool.value)
    values = (local.value, pool.value, difference)
    if difference <= tolerance_percent:
        return _result(
            PoolCorrelationClassification.MATCHED,
            now,
            mapping,
            values,
        )
    if prior_confirmed_deviations >= 1:
        return _result(
            PoolCorrelationClassification.DIVERGENT,
            now,
            mapping,
            values,
            reason="corroborated deviation exceeds tolerance",
        )
    return _result(
        PoolCorrelationClassification.INSUFFICIENT_DATA,
        now,
        mapping,
        values,
        reason="single deviation requires independent confirmation",
    )


def correlate_observations(
    observations: tuple[tuple[Measurement, Measurement], ...],
    *,
    observed_at: datetime,
    mapping: WorkerMapping | None = None,
    maximum_age_seconds: int = 600,
    tolerance_percent: Decimal = Decimal("20"),
) -> PoolCorrelation:
    """Correlate a sequence and alarm only after two compatible deviations."""
    if not observations:
        return _result(
            PoolCorrelationClassification.INSUFFICIENT_DATA,
            observed_at,
            mapping,
            reason="no observations",
        )
    confirmed = 0
    seen_observations: set[
        tuple[datetime, datetime, Decimal | None, Decimal | None]
    ] = set()
    result: PoolCorrelation | None = None
    for local, pool in observations:
        result = correlate_hashrates(
            local,
            pool,
            observed_at=observed_at,
            mapping=mapping,
            maximum_age_seconds=maximum_age_seconds,
            tolerance_percent=tolerance_percent,
            prior_confirmed_deviations=confirmed,
        )
        observation = (
            local.observed_at,
            pool.observed_at,
            local.value,
            pool.value,
        )
        if observation in seen_observations:
            continue
        seen_observations.add(observation)
        if (
            result.classification
            in {
                PoolCorrelationClassification.STALE,
                PoolCorrelationClassification.INCOMPATIBLE_WINDOW,
                PoolCorrelationClassification.INSUFFICIENT_DATA,
            }
            and result.relative_difference is None
        ):
            return result
        confirmed = (
            confirmed + 1
            if result.relative_difference is not None
            and result.relative_difference > tolerance_percent
            else 0
        )
    assert result is not None
    if (
        result.classification is PoolCorrelationClassification.MATCHED
        and result.relative_difference is not None
        and result.relative_difference <= tolerance_percent
    ):
        return result
    if confirmed < 2:
        return PoolCorrelation(
            classification=PoolCorrelationClassification.WARMING_UP,
            observed_at=result.observed_at,
            mapping=mapping,
            local_hashrate=result.local_hashrate,
            pool_hashrate=result.pool_hashrate,
            relative_difference=result.relative_difference,
            reason="divergence requires two distinct observations",
        )
    return result


def correlate_pool_worker(
    local: MinerSnapshot,
    pool_worker: PoolWorkerSnapshot | None,
    *,
    mapping: WorkerMapping | None,
    observed_at: datetime,
    maximum_age_seconds: int = 600,
    tolerance_percent: Decimal = Decimal("20"),
) -> PoolCorrelation:
    """Correlate normalized local and worker data conservatively."""
    if mapping is None or mapping.status in {
        WorkerMappingStatus.AMBIGUOUS,
        WorkerMappingStatus.UNMATCHED,
        WorkerMappingStatus.STALE,
    }:
        return _result(
            PoolCorrelationClassification.WORKER_MAPPING_AMBIGUOUS,
            _aware(observed_at, "observed_at"),
            mapping,
            reason="worker mapping is missing, ambiguous, unmatched, or stale",
        )
    if local.connection_state is MinerConnectionState.OFFLINE:
        return PoolCorrelation(
            classification=PoolCorrelationClassification.POOL_CONNECTION_LOST,
            observed_at=_aware(observed_at, "observed_at"),
            mapping=mapping,
            connection_state=local.connection_state.value,
            reason="local miner is offline",
        )
    if pool_worker is None or local.hashrate is None or pool_worker.hashrate is None:
        return _result(
            PoolCorrelationClassification.INSUFFICIENT_DATA,
            _aware(observed_at, "observed_at"),
            mapping,
            reason="local or pool-worker hashrate is unavailable",
        )
    if (
        pool_worker.last_share_at is None
        and pool_worker.accepted_shares is None
        and pool_worker.rejected_shares is None
    ):
        return _result(
            PoolCorrelationClassification.INSUFFICIENT_DATA,
            _aware(observed_at, "observed_at"),
            mapping,
            reason="pool worker share activity is unavailable",
        )
    result = correlate_hashrates(
        local.hashrate,
        pool_worker.hashrate,
        observed_at=observed_at,
        mapping=mapping,
        maximum_age_seconds=maximum_age_seconds,
        tolerance_percent=tolerance_percent,
    )
    return PoolCorrelation(
        classification=result.classification,
        observed_at=result.observed_at,
        mapping=result.mapping,
        local_hashrate=result.local_hashrate,
        pool_hashrate=result.pool_hashrate,
        relative_difference=result.relative_difference,
        reason=result.reason,
        share_activity=pool_worker.activity.value,
        connection_state=local.connection_state.value,
    )


def _relative_difference(local: Decimal, pool: Decimal) -> Decimal:
    if local == 0 and pool == 0:
        return Decimal(0)
    denominator = max(abs(local), abs(pool))
    return abs(local - pool) * 100 / denominator


def _result(
    classification: PoolCorrelationClassification,
    observed_at: datetime,
    mapping: WorkerMapping | None,
    values: tuple[Decimal, Decimal, Decimal] | None = None,
    *,
    reason: str | None = None,
) -> PoolCorrelation:
    local, pool, difference = values if values is not None else (None, None, None)
    return PoolCorrelation(
        classification=classification,
        observed_at=observed_at,
        mapping=mapping,
        local_hashrate=local,
        pool_hashrate=pool,
        relative_difference=difference,
        reason=reason,
    )


def _aware(value: datetime, field: str) -> datetime:
    try:
        return as_utc(value)
    except ValueError as err:
        raise ValueError(f"{field} must be timezone-aware") from err


classify_pool_correlation = correlate_hashrates

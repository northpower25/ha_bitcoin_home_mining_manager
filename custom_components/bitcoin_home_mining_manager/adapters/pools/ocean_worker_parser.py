"""Strict parsers for OCEAN's documented read-only account endpoints."""

from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation

from ...models.measurement import DataQuality, Measurement
from ...models.pool_account import PoolAccountSnapshot
from ...models.pool_worker import PoolWorkerSnapshot, WorkerActivityStatus
from .base import MiningPoolProtocolError

OCEAN_POOL_ID = "ocean"
SATOSHIS_PER_BITCOIN = Decimal(100_000_000)


def parse_ocean_result(payload: object) -> dict[str, object]:
    """Unwrap OCEAN's `{error, result}` response envelope."""
    if not isinstance(payload, dict):
        raise MiningPoolProtocolError("OCEAN response is not an object")
    if payload.get("error"):
        raise MiningPoolProtocolError("OCEAN API reported an error")
    result = payload.get("result")
    if not isinstance(result, dict):
        raise MiningPoolProtocolError("OCEAN response result is invalid")
    return result


def parse_account_snapshot(
    hashrate_payload: object,
    stats_payload: object,
    account_id: str,
    observed_at: datetime,
) -> PoolAccountSnapshot:
    """Normalize account hashrate and unpaid balance, preserving unknown fields."""
    hashrate = parse_ocean_result(hashrate_payload)
    stats = parse_ocean_result(stats_payload)
    hashrate_60s = _optional_decimal(hashrate.get("hashrate_60s"), "hashrate_60s")
    active_workers = _optional_counter(
        hashrate.get("active_worker_count"), "active_worker_count"
    )
    unpaid_sats = _optional_btc_sats(stats.get("unpaid"), "unpaid")
    measurement = Measurement(
        value=hashrate_60s,
        unit="H/s",
        observed_at=observed_at,
        source_id=f"ocean:{account_id}:hashrate",
        quality=DataQuality.VALID
        if hashrate_60s is not None
        else DataQuality.UNAVAILABLE,
        window_seconds=60,
    )
    return PoolAccountSnapshot(
        account_id=account_id,
        pool_id=OCEAN_POOL_ID,
        payout_address=None,
        unpaid_sats=unpaid_sats,
        paid_sats=None,
        worker_count=None,
        active_worker_count=active_workers,
        hashrate=measurement,
        observed_at=observed_at,
    )


def parse_worker_snapshots(
    payload: object, account_id: str
) -> tuple[PoolWorkerSnapshot, ...]:
    """Normalize OCEAN worker object keys as opaque, exact identifiers."""
    result = parse_ocean_result(payload)
    snap_ts = _required_number(result.get("snap_ts"), "snap_ts")
    if snap_ts < 0 or snap_ts != snap_ts.to_integral_value():
        raise MiningPoolProtocolError(
            "OCEAN snap_ts must be a non-negative whole second"
        )
    observed_at = datetime.fromtimestamp(int(snap_ts), UTC)
    workers = result.get("workers")
    if not isinstance(workers, dict):
        raise MiningPoolProtocolError("OCEAN workers field is invalid")
    snapshots = []
    for worker_id, entries in workers.items():
        if not isinstance(worker_id, str) or not worker_id.strip():
            raise MiningPoolProtocolError("OCEAN worker identifier is invalid")
        if (
            not isinstance(entries, list)
            or not entries
            or not isinstance(entries[0], dict)
        ):
            raise MiningPoolProtocolError("OCEAN worker record is invalid")
        worker = entries[0]
        hashrate = _optional_decimal(worker.get("hashrate_60s"), "hashrate_60s")
        hashrate_600s = _optional_decimal(worker.get("hashrate_600s"), "hashrate_600s")
        activity = (
            WorkerActivityStatus.ACTIVE
            if hashrate_600s is not None and hashrate_600s > 0
            else WorkerActivityStatus.INACTIVE
            if hashrate_600s is not None
            else WorkerActivityStatus.UNKNOWN
        )
        snapshots.append(
            PoolWorkerSnapshot(
                pool_id=OCEAN_POOL_ID,
                account_id=account_id,
                worker_id=worker_id,
                hashrate=Measurement(
                    value=hashrate,
                    unit="H/s",
                    observed_at=observed_at,
                    source_id=f"ocean:{account_id}:{worker_id}:hashrate",
                    quality=DataQuality.VALID
                    if hashrate is not None
                    else DataQuality.UNAVAILABLE,
                    window_seconds=60,
                ),
                observed_at=observed_at,
                quality=DataQuality.VALID,
                window_seconds=60,
                activity=activity,
            )
        )
    return tuple(snapshots)


def _required_number(value: object, field: str) -> Decimal:
    number = _optional_decimal(value, field)
    if number is None:
        raise MiningPoolProtocolError(f"OCEAN {field} is required")
    return number


def _optional_decimal(value: object, field: str) -> Decimal | None:
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        raise MiningPoolProtocolError(f"OCEAN {field} is invalid")
    try:
        number = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError) as err:
        raise MiningPoolProtocolError(f"OCEAN {field} is invalid") from err
    if not number.is_finite() or number < 0:
        raise MiningPoolProtocolError(f"OCEAN {field} is invalid")
    return number


def _optional_counter(value: object, field: str) -> int | None:
    number = _optional_decimal(value, field)
    if number is None:
        return None
    if number != number.to_integral_value():
        raise MiningPoolProtocolError(f"OCEAN {field} is invalid")
    return int(number)


def _optional_btc_sats(value: object, field: str) -> int | None:
    btc = _optional_decimal(value, field)
    if btc is None:
        return None
    sats = btc * SATOSHIS_PER_BITCOIN
    if sats != sats.to_integral_value():
        raise MiningPoolProtocolError(f"OCEAN {field} is not a whole satoshi value")
    return int(sats)

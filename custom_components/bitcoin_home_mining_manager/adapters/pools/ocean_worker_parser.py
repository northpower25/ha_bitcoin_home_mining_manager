"""Strict parsers for OCEAN's documented read-only account endpoints."""

import re
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from hashlib import sha256

from ...models.measurement import DataQuality, Measurement
from ...models.pool_account import PoolAccountSnapshot
from ...models.pool_worker import PoolWorkerSnapshot, WorkerActivityStatus
from .base import MiningPoolProtocolError

OCEAN_POOL_ID = "ocean"
_HASHRATE_FIELD = re.compile(r"^hashrate_([1-9][0-9]*)s$")
_MIN_UNIX_SECONDS = 1_000_000_000
_MAX_UNIX_SECONDS = 2_200_000_000


def parse_ocean_result(payload: object) -> dict[str, object]:
    """Unwrap an OCEAN result, accepting success envelopes without `error`."""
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
    stats_payload: object | None,
    account_id: str,
    observed_at: datetime,
) -> PoolAccountSnapshot:
    """Normalize all released account hashrate windows."""
    hashrate = parse_ocean_result(hashrate_payload)
    if stats_payload is not None:
        parse_ocean_result(stats_payload)
    hashrates = _parse_hashrates(
        hashrate,
        observed_at,
        f"ocean:{sha256(account_id.encode()).hexdigest()[:24]}",
    )
    active_workers = _optional_counter(
        hashrate.get("active_worker_count"), "active_worker_count"
    )
    return PoolAccountSnapshot(
        account_id=account_id,
        pool_id=OCEAN_POOL_ID,
        payout_address=None,
        unpaid_sats=None,
        paid_sats=None,
        worker_count=None,
        active_worker_count=active_workers,
        hashrates=hashrates,
        observed_at=observed_at,
    )


def parse_worker_snapshots(
    payload: object, account_id: str
) -> tuple[PoolWorkerSnapshot, ...]:
    """Normalize OCEAN worker object keys as opaque, exact identifiers."""
    result = parse_ocean_result(payload)
    snap_ts = _required_number(result.get("snap_ts"), "snap_ts")
    if (
        snap_ts < _MIN_UNIX_SECONDS
        or snap_ts > _MAX_UNIX_SECONDS
        or snap_ts != snap_ts.to_integral_value()
    ):
        raise MiningPoolProtocolError(
            "OCEAN snap_ts must be a plausible whole Unix second"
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
            or len(entries) != 1
            or not isinstance(entries[0], dict)
        ):
            raise MiningPoolProtocolError("OCEAN worker record is invalid")
        worker = entries[0]
        hashrate_600s = _optional_decimal(worker.get("hashrate_600s"), "hashrate_600s")
        source_identity = sha256(f"{account_id}\0{worker_id}".encode()).hexdigest()[:24]
        hashrates = _parse_hashrates(worker, observed_at, f"ocean:{source_identity}")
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
                hashrates=hashrates,
                observed_at=observed_at,
                quality=DataQuality.VALID,
                window_seconds=60,
                activity=activity,
            )
        )
    return tuple(snapshots)


def _parse_hashrates(
    value: dict[str, object], observed_at: datetime, source_prefix: str
) -> tuple[Measurement, ...]:
    """Parse every observed hashrate window by its encoded seconds."""
    parsed: list[Measurement] = []
    for field, match in sorted(
        (
            (field, match)
            for field in value
            if (match := _HASHRATE_FIELD.fullmatch(field)) is not None
        ),
        key=lambda item: int(item[1].group(1)),
    ):
        number = _optional_decimal(value[field], field)
        parsed.append(
            Measurement(
                value=number,
                unit="H/s",
                observed_at=observed_at,
                source_id=f"{source_prefix}:{field}",
                quality=(
                    DataQuality.VALID if number is not None else DataQuality.UNAVAILABLE
                ),
                window_seconds=int(match.group(1)),
            )
        )
    if not parsed:
        raise MiningPoolProtocolError("OCEAN response has no hashrate windows")
    return tuple(parsed)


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

"""Parsers for documented Mempool mining-pool response shapes.

Fixtures used by the integration are synthetic and need real-endpoint
verification.
"""

from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from typing import Any

from ...models.measurement import (
    DataQuality,
    Measurement,
    as_utc,
    is_valid_decimal,
    measurement_from_raw,
)
from ...models.pool import PoolBlock, PoolHashratePoint, PoolHistory, PoolSnapshot
from .base import MiningPoolProtocolError

OCEAN_POOL_SLUG = "ocean"
WEEK_SECONDS = 7 * 24 * 60 * 60


def parse_pool_info(
    pools_payload: object,
    observed_at: datetime,
    detail_payload: object | None = None,
) -> PoolSnapshot:
    """Normalize documented 3d pool-list and optional detail payloads."""
    now = _aware(observed_at, "observed_at")
    pools = _object(pools_payload, "pool list response")
    entries = pools.get("pools")
    if not isinstance(entries, list):
        raise MiningPoolProtocolError("pool list response is missing pools")
    ocean: dict[str, Any] | None = None
    for item in entries:
        if not isinstance(item, dict):
            continue
        slug = item.get("slug")
        name = item.get("name")
        if (
            isinstance(slug, str)
            and slug.casefold() == OCEAN_POOL_SLUG
            or isinstance(name, str)
            and name.casefold() == OCEAN_POOL_SLUG
        ):
            ocean = item
            break
    if ocean is None:
        raise MiningPoolProtocolError("OCEAN is absent from the pool list")

    detail = (
        _object(detail_payload, "pool detail response")
        if detail_payload is not None
        else None
    )
    detail_pool = detail.get("pool") if detail is not None else None
    if detail_pool is not None and not isinstance(detail_pool, dict):
        raise MiningPoolProtocolError("pool detail pool must be an object")
    metadata = detail_pool or ocean
    slug = _required_string(metadata.get("slug", ocean.get("slug")), "slug")
    name = _required_string(metadata.get("name", ocean.get("name")), "name")
    if slug.casefold() != OCEAN_POOL_SLUG:
        raise MiningPoolProtocolError("pool detail does not identify OCEAN")

    block_count_3d = _optional_nonnegative_int(ocean.get("blockCount"), "blockCount")
    total_blocks_3d = _optional_nonnegative_int(
        pools.get("blockCount"), "pools.blockCount"
    )
    share_raw = _pool_list_share(block_count_3d, total_blocks_3d)
    pool_hashrate = _optional_nonnegative_decimal(
        ocean.get("lastEstimatedHashrate3d"),
        "lastEstimatedHashrate3d",
    )
    hashrate_raw = (
        _nonnegative_decimal(detail.get("estimatedHashrate"), "estimatedHashrate")
        if detail is not None and detail.get("estimatedHashrate") is not None
        else pool_hashrate
        if pool_hashrate is not None
        else _estimated_hashrate(
            pools.get("lastEstimatedHashrate3d"),
            block_count_3d,
            total_blocks_3d,
        )
    )

    block_count_24h: int | None = None
    block_count_7d: int | None = None
    total_reward_sats: int | None = None
    if detail is not None:
        counts = detail.get("blockCount")
        if counts is not None and not isinstance(counts, dict):
            raise MiningPoolProtocolError("pool blockCount must be an object")
        if isinstance(counts, dict):
            block_count_24h = _optional_nonnegative_int(
                counts.get("24h"), "blockCount.24h"
            )
            block_count_7d = _optional_nonnegative_int(
                counts.get("1w"), "blockCount.1w"
            )
        shares = detail.get("blockShare")
        if shares is not None and not isinstance(shares, dict):
            raise MiningPoolProtocolError("pool blockShare must be an object")
        if isinstance(shares, dict) and shares.get("24h") is not None:
            share_raw = _fraction_to_percent(shares.get("24h"), "blockShare.24h")
        elif (
            isinstance(shares, dict)
            and shares.get("1w") is not None
            and share_raw is None
        ):
            share_raw = _fraction_to_percent(shares.get("1w"), "blockShare.1w")
        if detail.get("totalReward") is not None:
            total_reward_sats = _nonnegative_int(
                detail.get("totalReward"), "totalReward"
            )

    hashrate = _measurement(hashrate_raw, "H/s", now, "mempool:ocean:pool-hashrate")
    network_share = _measurement(share_raw, "%", now, "mempool:ocean:network-share")
    return PoolSnapshot(
        pool_id=str(metadata.get("id", metadata.get("poolId", slug))),
        provider_id="mempool:ocean",
        name=name,
        hashrate_hs=hashrate,
        network_share_percent=network_share,
        blocks_24h=block_count_24h,
        blocks_7d=block_count_7d,
        observed_at=now,
        slug=slug,
        block_count_3d=block_count_3d,
        total_reward_sats=total_reward_sats,
    )


def parse_pool_history(payload: object, observed_at: datetime) -> PoolHistory:
    """Normalize the documented weekly OCEAN hashrate history."""
    now = _aware(observed_at, "observed_at")
    if not isinstance(payload, list):
        raise MiningPoolProtocolError("pool hashrate history must be a list")
    points: list[PoolHashratePoint] = []
    for index, raw in enumerate(payload):
        if not isinstance(raw, dict):
            raise MiningPoolProtocolError(f"history point {index} must be an object")
        timestamp = _timestamp(raw.get("timestamp"), f"history[{index}].timestamp")
        hashrate = measurement_from_raw(
            raw.get("avgHashrate"),
            unit="H/s",
            observed_at=timestamp,
            source_id="mempool:ocean:history",
            window_seconds=WEEK_SECONDS,
        )
        if hashrate.quality is DataQuality.INVALID:
            raise MiningPoolProtocolError(
                f"history[{index}].avgHashrate is not numeric"
            )
        if hashrate.value is not None and hashrate.value < 0:
            raise MiningPoolProtocolError(f"history[{index}].avgHashrate is negative")
        share_value = raw.get("share")
        network_share: Measurement | None = None
        if share_value is not None:
            network_share = _measurement(
                _fraction_to_percent(share_value, f"history[{index}].share"),
                "%",
                timestamp,
                "mempool:ocean:history-share",
                window_seconds=WEEK_SECONDS,
            )
        points.append(
            PoolHashratePoint(
                hashrate=hashrate,
                network_share=network_share,
                observed_at=timestamp,
            )
        )
    points.sort(key=lambda point: point.observed_at)
    return PoolHistory(
        pool_id=OCEAN_POOL_SLUG,
        points=tuple(points),
        observed_at=now,
        window_seconds=WEEK_SECONDS,
    )


def parse_recent_blocks(payload: object) -> tuple[PoolBlock, ...]:
    """Normalize documented Mempool block objects without trusting extras."""
    if not isinstance(payload, list):
        raise MiningPoolProtocolError("pool blocks response must be a list")
    blocks: list[PoolBlock] = []
    for index, raw in enumerate(payload):
        if not isinstance(raw, dict):
            raise MiningPoolProtocolError(f"block {index} must be an object")
        height = _nonnegative_int(raw.get("height"), f"block[{index}].height")
        timestamp = _timestamp(raw.get("timestamp"), f"block[{index}].timestamp")
        block_hash = raw.get("id", raw.get("hash"))
        if block_hash is not None:
            block_hash = _required_string(block_hash, f"block[{index}].id")
        extras = raw.get("extras")
        if extras is not None and not isinstance(extras, dict):
            raise MiningPoolProtocolError(f"block[{index}].extras must be an object")
        reward = None
        if isinstance(extras, dict) and extras.get("reward") is not None:
            reward = _nonnegative_int(
                extras.get("reward"), f"block[{index}].extras.reward"
            )
        blocks.append(
            PoolBlock(
                height=height,
                block_hash=block_hash,
                mined_at=timestamp,
                pool_id=OCEAN_POOL_SLUG,
                total_reward_sats=reward,
            )
        )
    blocks.sort(key=lambda block: block.height, reverse=True)
    return tuple(blocks)


def _object(value: object, field: str) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise MiningPoolProtocolError(f"{field} must be an object")
    return value


def _aware(value: object, field: str) -> datetime:
    if not isinstance(value, datetime):
        raise MiningPoolProtocolError(f"{field} must be a datetime")
    try:
        return as_utc(value)
    except ValueError as err:
        raise MiningPoolProtocolError(f"{field} must be timezone-aware") from err


def _timestamp(value: object, field: str) -> datetime:
    number = _decimal(value, field)
    if number < 0:
        raise MiningPoolProtocolError(f"{field} must be non-negative")
    try:
        return datetime.fromtimestamp(float(number), UTC)
    except (OverflowError, OSError, ValueError) as err:
        raise MiningPoolProtocolError(f"{field} is out of range") from err


def _decimal(value: object, field: str) -> Decimal:
    if isinstance(value, bool) or not is_valid_decimal(value):
        raise MiningPoolProtocolError(f"{field} is not numeric")
    try:
        return Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError) as err:
        raise MiningPoolProtocolError(f"{field} is not numeric") from err


def _nonnegative_int(value: object, field: str) -> int:
    number = _decimal(value, field)
    if number != number.to_integral_value() or number < 0:
        raise MiningPoolProtocolError(f"{field} is not a non-negative integer")
    return int(number)


def _nonnegative_decimal(value: object, field: str) -> Decimal:
    number = _decimal(value, field)
    if number < 0:
        raise MiningPoolProtocolError(f"{field} must be non-negative")
    return number


def _optional_nonnegative_decimal(value: object, field: str) -> Decimal | None:
    if value is None:
        return None
    return _nonnegative_decimal(value, field)


def _optional_nonnegative_int(value: object, field: str) -> int | None:
    if value is None:
        return None
    return _nonnegative_int(value, field)


def _required_string(value: object, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise MiningPoolProtocolError(f"{field} must be a non-empty string")
    return value


def _fraction_to_percent(value: object, field: str) -> Decimal:
    number = _decimal(value, field)
    if number < 0 or number > 1:
        raise MiningPoolProtocolError(f"{field} must be between zero and one")
    return number * 100


def _pool_list_share(
    pool_blocks: int | None, total_blocks: int | None
) -> Decimal | None:
    if pool_blocks is None or total_blocks is None or total_blocks == 0:
        return None
    return Decimal(pool_blocks) * 100 / Decimal(total_blocks)


def _estimated_hashrate(
    network_hashrate: object, pool_blocks: int | None, total_blocks: int | None
) -> Decimal | None:
    if network_hashrate is None:
        return None
    hashrate = _nonnegative_decimal(network_hashrate, "lastEstimatedHashrate3d")
    if (
        pool_blocks is None
        or total_blocks is None
        or total_blocks == 0
        or pool_blocks == 0
    ):
        return None if pool_blocks == 0 or total_blocks == 0 else hashrate
    return hashrate * Decimal(pool_blocks) / Decimal(total_blocks)


def _measurement(
    value: object,
    unit: str,
    observed_at: datetime,
    source_id: str,
    *,
    window_seconds: int | None = None,
) -> Measurement:
    return measurement_from_raw(
        value,
        unit=unit,
        observed_at=observed_at,
        source_id=source_id,
        window_seconds=window_seconds,
    )


parse_ocean_pool_info = parse_pool_info
parse_ocean_pool_history = parse_pool_history
parse_ocean_recent_blocks = parse_recent_blocks
parse_hashrate_history = parse_pool_history

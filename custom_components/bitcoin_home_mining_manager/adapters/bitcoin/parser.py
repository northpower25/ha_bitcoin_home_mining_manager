"""Parsers for documented Mempool API response shapes.

Fixtures used by this integration are synthetic and require real-API verification.
"""

from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from typing import Any

from ...const import MEMPOOL_CURRENCIES
from ...models.bitcoin_network import (
    BitcoinDifficultySnapshot,
    BitcoinNetworkSnapshot,
)
from ...models.bitcoin_price import BitcoinPrice, BitcoinPriceSnapshot
from .base import BitcoinProviderProtocolError


def parse_prices(
    payload: object, currencies: tuple[str, ...], now: datetime
) -> BitcoinPriceSnapshot:
    """Parse `/api/v1/prices` for selected currencies."""
    data = _object(payload)
    time = _timestamp(data.get("time", int(now.timestamp())), "time")
    prices = tuple(
        BitcoinPrice(currency, _decimal(data.get(currency), currency), time)
        for currency in currencies
        if currency in MEMPOOL_CURRENCIES
    )
    if len(prices) != len(currencies):
        raise BitcoinProviderProtocolError("unsupported or missing fiat currency")
    return BitcoinPriceSnapshot(prices, time)


def parse_network(
    height_payload: object,
    hashrate_payload: object,
    now: datetime,
    *,
    fees_payload: object | None = None,
    mempool_payload: object | None = None,
    reward_payload: object | None = None,
    block_payload: object | None = None,
) -> BitcoinNetworkSnapshot:
    """Parse block height and the documented 3d mining response."""
    height = _integer(height_payload, "block height")
    data = _object(hashrate_payload)
    fees = _object(fees_payload) if fees_payload is not None else {}
    mempool = _object(mempool_payload) if mempool_payload is not None else {}
    rewards = _object(reward_payload) if reward_payload is not None else {}
    block = _object(block_payload) if block_payload is not None else {}
    total_fee = (
        _nonnegative_decimal(rewards.get("totalFee"), "totalFee")
        if rewards.get("totalFee") is not None
        else None
    )
    total_tx = (
        _nonnegative_integer(rewards.get("totalTx"), "totalTx")
        if rewards.get("totalTx") is not None
        else None
    )
    latest_block_miner = None
    extras = block.get("extras")
    if extras is not None:
        if not isinstance(extras, dict):
            raise BitcoinProviderProtocolError("extras must be an object")
        pool = extras.get("pool")
        if pool is not None:
            if not isinstance(pool, dict):
                raise BitcoinProviderProtocolError("extras.pool must be an object")
            name = pool.get("name")
            if isinstance(name, str) and name.strip():
                latest_block_miner = name
    return BitcoinNetworkSnapshot(
        block_height=height,
        hashrate=_optional_decimal(data.get("currentHashrate"), "currentHashrate"),
        difficulty=_optional_decimal(
            data.get("currentDifficulty"), "currentDifficulty"
        ),
        observed_at=now,
        fastest_fee=_optional_nonnegative_decimal(fees.get("fastestFee"), "fastestFee"),
        half_hour_fee=_optional_nonnegative_decimal(
            fees.get("halfHourFee"), "halfHourFee"
        ),
        hour_fee=_optional_nonnegative_decimal(fees.get("hourFee"), "hourFee"),
        economy_fee=_optional_nonnegative_decimal(fees.get("economyFee"), "economyFee"),
        minimum_fee=_optional_nonnegative_decimal(fees.get("minimumFee"), "minimumFee"),
        mempool_size=(
            _nonnegative_integer(mempool.get("vsize"), "vsize")
            if mempool.get("vsize") is not None
            else None
        ),
        mempool_tx_count=(
            _nonnegative_integer(mempool.get("count"), "count")
            if mempool.get("count") is not None
            else None
        ),
        total_miners_reward=(
            _nonnegative_decimal(rewards.get("totalReward"), "totalReward")
            / Decimal(100_000_000)
            if rewards.get("totalReward") is not None
            else None
        ),
        avg_block_fees=(
            total_fee / Decimal(144 * 100_000_000) if total_fee is not None else None
        ),
        avg_tx_fee=(
            total_fee / Decimal(max(total_tx or 0, 1))
            if total_fee is not None
            else None
        ),
        latest_block_miner=latest_block_miner,
    )


def parse_difficulty(payload: object, now: datetime) -> BitcoinDifficultySnapshot:
    """Parse `/api/v1/difficulty-adjustment`."""
    data = _object(payload)
    remaining = _integer(data.get("remainingBlocks"), "remainingBlocks")
    return BitcoinDifficultySnapshot(
        difficulty_adjustment=_decimal(
            data.get("difficultyChange"), "difficultyChange"
        ),
        remaining_blocks=remaining,
        progress=_optional_decimal(data.get("progressPercent"), "progressPercent"),
        estimated_retarget=_optional_timestamp(
            data.get("estimatedRetargetDate"),
            "estimatedRetargetDate",
            milliseconds=True,
        ),
        observed_at=now,
    )


def _object(payload: object) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise BitcoinProviderProtocolError("provider response must be a JSON object")
    return payload


def _decimal(value: object, field: str) -> Decimal:
    if isinstance(value, bool):
        raise BitcoinProviderProtocolError(f"{field} is not numeric")
    try:
        result = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError) as err:
        raise BitcoinProviderProtocolError(f"{field} is not numeric") from err
    if not result.is_finite():
        raise BitcoinProviderProtocolError(f"{field} must be finite")
    return result


def _optional_decimal(value: object, field: str) -> Decimal | None:
    if value is None:
        return None
    return _decimal(value, field)


def _integer(value: object, field: str) -> int:
    if isinstance(value, bool):
        raise BitcoinProviderProtocolError(f"{field} is not an integer")
    try:
        number = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError) as err:
        raise BitcoinProviderProtocolError(f"{field} is not an integer") from err
    if not number.is_finite() or number != number.to_integral_value():
        raise BitcoinProviderProtocolError(f"{field} is not an integer")
    result = int(number)
    if result < 0:
        raise BitcoinProviderProtocolError(f"{field} must be non-negative")
    return result


def _nonnegative_integer(value: object, field: str) -> int:
    result = _integer(value, field)
    return result


def _nonnegative_decimal(value: object, field: str) -> Decimal:
    result = _decimal(value, field)
    if result < 0:
        raise BitcoinProviderProtocolError(f"{field} must be non-negative")
    return result


def _optional_nonnegative_decimal(value: object, field: str) -> Decimal | None:
    return None if value is None else _nonnegative_decimal(value, field)


def _timestamp(value: object, field: str, *, milliseconds: bool = False) -> datetime:
    try:
        number = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError) as err:
        raise BitcoinProviderProtocolError(f"{field} is not a timestamp") from err
    if not number.is_finite():
        raise BitcoinProviderProtocolError(f"{field} is not a timestamp")
    try:
        seconds = number / 1000 if milliseconds else number
        return datetime.fromtimestamp(float(seconds), UTC)
    except (OverflowError, OSError, ValueError) as err:
        raise BitcoinProviderProtocolError(f"{field} is out of range") from err


def _optional_timestamp(
    value: object, field: str, *, milliseconds: bool = False
) -> datetime | None:
    if value is None:
        return None
    return _timestamp(value, field, milliseconds=milliseconds)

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
    height_payload: object, hashrate_payload: object, now: datetime
) -> BitcoinNetworkSnapshot:
    """Parse block height and the documented 3d mining response."""
    height = _integer(height_payload, "block height")
    data = _object(hashrate_payload)
    return BitcoinNetworkSnapshot(
        block_height=height,
        hashrate=_optional_decimal(data.get("currentHashrate"), "currentHashrate"),
        difficulty=_optional_decimal(
            data.get("currentDifficulty"), "currentDifficulty"
        ),
        observed_at=now,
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

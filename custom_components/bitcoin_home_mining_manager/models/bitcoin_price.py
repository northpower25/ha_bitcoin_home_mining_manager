"""Normalized Bitcoin fiat-price models."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal


@dataclass(frozen=True, slots=True)
class BitcoinPrice:
    """One BTC price in a known fiat currency."""

    currency: str
    value: Decimal
    observed_at: datetime


@dataclass(frozen=True, slots=True)
class BitcoinPriceSnapshot:
    """A consistent set of configured BTC prices."""

    prices: tuple[BitcoinPrice, ...]
    observed_at: datetime

    def price(self, currency: str) -> Decimal | None:
        """Return a selected currency's price."""
        return next(
            (price.value for price in self.prices if price.currency == currency),
            None,
        )

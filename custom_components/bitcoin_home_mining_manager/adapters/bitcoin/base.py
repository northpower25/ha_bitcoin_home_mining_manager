"""Read-only Bitcoin provider contract and errors."""

from abc import ABC, abstractmethod

from ...models.bitcoin_network import (
    BitcoinDifficultySnapshot,
    BitcoinNetworkSnapshot,
)
from ...models.bitcoin_price import BitcoinPriceSnapshot


class BitcoinProviderError(Exception):
    """Base public network provider error."""


class BitcoinProviderTimeoutError(BitcoinProviderError):
    """A provider request timed out."""


class BitcoinProviderConnectionError(BitcoinProviderError):
    """A provider could not be reached or rejected a request."""


class BitcoinProviderProtocolError(BitcoinProviderError):
    """A provider response did not match its documented contract."""


class BitcoinProviderRateLimitError(BitcoinProviderConnectionError):
    """A provider rate limit was reached."""


class BitcoinProviderUnsupportedError(BitcoinProviderError):
    """A provider does not expose an optional API function."""


class BitcoinProvider(ABC):
    """Read-only asynchronous Bitcoin data provider."""

    @abstractmethod
    async def async_get_prices(
        self, currencies: tuple[str, ...]
    ) -> BitcoinPriceSnapshot:
        """Return selected BTC fiat prices."""

    @abstractmethod
    async def async_get_network(self) -> BitcoinNetworkSnapshot:
        """Return current network metrics."""

    @abstractmethod
    async def async_get_difficulty(self) -> BitcoinDifficultySnapshot:
        """Return the current difficulty-retarget estimate."""

    @abstractmethod
    async def async_close(self) -> None:
        """Cancel retained provider work."""

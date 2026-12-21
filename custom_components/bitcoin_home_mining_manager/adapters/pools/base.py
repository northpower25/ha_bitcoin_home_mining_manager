"""Read-only mining-pool and worker provider boundaries."""

from abc import ABC, abstractmethod

from ...models.pool import PoolBlock, PoolCapabilitySet, PoolHistory, PoolSnapshot
from ...models.pool_account import PoolAccountSnapshot
from ...models.pool_worker import PoolWorkerSnapshot


class MiningPoolProviderError(Exception):
    """Base error for a public mining-pool provider."""


class MiningPoolTimeoutError(MiningPoolProviderError):
    """A pool provider request timed out."""


class MiningPoolConnectionError(MiningPoolProviderError):
    """A pool provider could not be reached or rejected a request."""


class MiningPoolProtocolError(MiningPoolProviderError):
    """A pool response did not match a documented contract."""


class MiningPoolRateLimitError(MiningPoolConnectionError):
    """A pool provider rate limit was reached."""

    def __init__(
        self,
        message: str = "Pool provider rate limit reached",
        *,
        retry_after: float | None = None,
    ) -> None:
        """Retain an optional bounded server retry delay."""
        super().__init__(message)
        self.retry_after = retry_after


class MiningPoolUnsupportedError(MiningPoolProviderError):
    """A pool provider capability is explicitly unsupported."""


class MiningPoolIdentityConflictError(MiningPoolProviderError):
    """A configured pool identity no longer matches its source."""


class MiningPoolProvider(ABC):
    """Read-only asynchronous pool-level data provider."""

    @property
    @abstractmethod
    def capabilities(self) -> PoolCapabilitySet:
        """Describe supported, documented provider capabilities."""

    @abstractmethod
    async def async_get_pool_info(self) -> PoolSnapshot:
        """Return current public OCEAN pool information."""

    @abstractmethod
    async def async_get_pool_history(self) -> PoolHistory:
        """Return known weekly pool hashrate history."""

    @abstractmethod
    async def async_get_recent_blocks(self) -> tuple[PoolBlock, ...]:
        """Return the recent documented pool blocks."""

    @abstractmethod
    async def async_close(self) -> None:
        """Release provider-owned work without closing shared dependencies."""


class MiningWorkerProvider(ABC):
    """Separate optional worker/account provider boundary."""

    @abstractmethod
    async def async_get_account(self, account_id: str) -> PoolAccountSnapshot:
        """Return one account snapshot when a contract is supported."""

    @abstractmethod
    async def async_get_workers(
        self, account_id: str
    ) -> tuple[PoolWorkerSnapshot, ...]:
        """Return workers for one account when a contract is supported."""

    @abstractmethod
    async def async_close(self) -> None:
        """Release provider-owned work."""


MiningPoolError = MiningPoolProviderError
PoolProvider = MiningPoolProvider
PoolProviderError = MiningPoolProviderError
PoolProviderConnectionError = MiningPoolConnectionError
PoolProviderProtocolError = MiningPoolProtocolError
PoolProviderTimeoutError = MiningPoolTimeoutError
PoolProviderUnsupportedError = MiningPoolUnsupportedError
PoolConnectionError = MiningPoolConnectionError
PoolTimeoutError = MiningPoolTimeoutError
PoolProtocolError = MiningPoolProtocolError
PoolRateLimitError = MiningPoolRateLimitError
PoolUnsupportedCapabilityError = MiningPoolUnsupportedError
PoolIdentityConflictError = MiningPoolIdentityConflictError
WorkerProvider = MiningWorkerProvider

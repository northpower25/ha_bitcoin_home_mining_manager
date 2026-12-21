"""OCEAN pool coordinators."""

import asyncio
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from ..adapters.pools.base import (
    MiningPoolProvider,
    MiningPoolProviderError,
    MiningPoolRateLimitError,
    MiningWorkerProvider,
)
from ..const import (
    DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL,
    DEFAULT_OCEAN_POOL_HISTORY_INTERVAL,
    DEFAULT_OCEAN_POOL_INFO_INTERVAL,
    DOMAIN,
)
from ..models.pool import PoolBlock, PoolHistory, PoolSnapshot
from ..models.pool_account import PoolAccountSnapshot
from ..models.pool_worker import PoolWorkerSnapshot


class OceanPoolInfoCoordinator(DataUpdateCoordinator[PoolSnapshot]):
    """Poll only the public pool summary."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: MiningPoolProvider,
        provider_id: str,
        interval: int = DEFAULT_OCEAN_POOL_INFO_INTERVAL,
    ) -> None:
        """Initialize the pool-info coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}.info"),
            name=f"{DOMAIN}:{provider_id}:ocean-info",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider

    async def _async_update_data(self) -> PoolSnapshot:
        """Fetch one public pool summary."""
        try:
            return await self.provider.async_get_pool_info()
        except MiningPoolProviderError as err:
            raise UpdateFailed(type(err).__name__) from err


class OceanPoolHistoryCoordinator(DataUpdateCoordinator[PoolHistory]):
    """Poll the weekly OCEAN hashrate history."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: MiningPoolProvider,
        provider_id: str,
        interval: int = DEFAULT_OCEAN_POOL_HISTORY_INTERVAL,
    ) -> None:
        """Initialize the history coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}.history"),
            name=f"{DOMAIN}:{provider_id}:ocean-history",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider

    async def _async_update_data(self) -> PoolHistory:
        """Fetch the documented weekly history."""
        try:
            return await self.provider.async_get_pool_history()
        except MiningPoolProviderError as err:
            raise UpdateFailed(type(err).__name__) from err


class OceanPoolBlocksCoordinator(DataUpdateCoordinator[tuple[PoolBlock, ...]]):
    """Poll recent OCEAN-attributed blocks."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: MiningPoolProvider,
        provider_id: str,
        interval: int = DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL,
    ) -> None:
        """Initialize the recent-block coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}.blocks"),
            name=f"{DOMAIN}:{provider_id}:ocean-blocks",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider

    async def _async_update_data(self) -> tuple[PoolBlock, ...]:
        """Fetch recent documented blocks."""
        try:
            return await self.provider.async_get_recent_blocks()
        except MiningPoolProviderError as err:
            raise UpdateFailed(type(err).__name__) from err


@dataclass(frozen=True, slots=True)
class OceanAccountData:
    """One coherent account and worker polling result."""

    account: PoolAccountSnapshot
    workers: tuple[PoolWorkerSnapshot, ...]
    updated_at: datetime


DEFAULT_OCEAN_ACCOUNT_INTERVAL = 60
MAX_OCEAN_ACCOUNT_BACKOFF = 3600


class OceanWorkersCoordinator(DataUpdateCoordinator[OceanAccountData]):
    """Poll one OCEAN wallet with bounded interval backoff."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: MiningWorkerProvider,
        provider_id: str,
        account_id: str,
        interval: int = DEFAULT_OCEAN_ACCOUNT_INTERVAL,
    ) -> None:
        """Initialize an unconfigured worker coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}.workers"),
            name=f"{DOMAIN}:{provider_id}:ocean-workers",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider
        self.account_id = account_id
        self._base_interval = interval
        self._consecutive_failures = 0

    async def _async_update_data(self) -> OceanAccountData:
        """Fetch account and worker views while retaining stale data on failure."""
        tasks = (
            asyncio.create_task(self.provider.async_get_account(self.account_id)),
            asyncio.create_task(self.provider.async_get_workers(self.account_id)),
        )
        try:
            account, workers = await asyncio.gather(*tasks)
        except asyncio.CancelledError:
            for task in tasks:
                task.cancel()
            await asyncio.gather(*tasks, return_exceptions=True)
            raise
        except MiningPoolProviderError as err:
            for task in tasks:
                task.cancel()
            await asyncio.gather(*tasks, return_exceptions=True)
            self._consecutive_failures += 1
            retry_after = (
                err.retry_after if isinstance(err, MiningPoolRateLimitError) else None
            )
            self.update_interval = timedelta(
                seconds=max(
                    retry_after or 0,
                    min(
                        self._base_interval * 2**self._consecutive_failures,
                        MAX_OCEAN_ACCOUNT_BACKOFF,
                    ),
                )
            )
            raise UpdateFailed(type(err).__name__) from err
        self._consecutive_failures = 0
        self.update_interval = timedelta(seconds=self._base_interval)
        return OceanAccountData(
            account=account,
            workers=workers,
            updated_at=datetime.now(UTC),
        )


OceanPoolCoordinator = OceanPoolInfoCoordinator

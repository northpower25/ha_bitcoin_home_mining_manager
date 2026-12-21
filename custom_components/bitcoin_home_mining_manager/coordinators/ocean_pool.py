"""OCEAN pool coordinators."""

import asyncio
from dataclasses import dataclass
from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from ..adapters.pools.base import (
    MiningPoolProvider,
    MiningPoolProviderError,
    MiningPoolUnsupportedError,
    MiningWorkerProvider,
)
from ..const import DEFAULT_OCEAN_POOL_INTERVAL, DOMAIN
from ..models.pool import PoolBlock, PoolHistory, PoolSnapshot


@dataclass(frozen=True, slots=True)
class OceanPoolData:
    """One combined, pool-only OCEAN update."""

    pool: PoolSnapshot
    history: PoolHistory
    recent_blocks: tuple[PoolBlock, ...]

    @property
    def info(self) -> PoolSnapshot:
        """Return the current pool summary."""
        return self.pool

    @property
    def blocks(self) -> tuple[PoolBlock, ...]:
        """Return recent documented blocks."""
        return self.recent_blocks


class OceanPoolCoordinator(DataUpdateCoordinator[OceanPoolData]):
    """Poll OCEAN pool-level data on one conservative interval."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: MiningPoolProvider,
        provider_id: str,
        interval: int = DEFAULT_OCEAN_POOL_INTERVAL,
    ) -> None:
        """Initialize a combined pool-only coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}"),
            name=f"{DOMAIN}:{provider_id}:ocean-pool",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider

    async def _async_update_data(self) -> OceanPoolData:
        """Fetch all documented pool-level resources."""
        try:
            pool, history, blocks = await asyncio.gather(
                self.provider.async_get_pool_info(),
                self.provider.async_get_pool_history(),
                self.provider.async_get_recent_blocks(),
            )
            return OceanPoolData(pool, history, blocks)
        except MiningPoolProviderError as err:
            raise UpdateFailed(type(err).__name__) from err


class OceanPoolInfoCoordinator(DataUpdateCoordinator[PoolSnapshot]):
    """Poll only the public pool summary."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: MiningPoolProvider,
        provider_id: str,
        interval: int = DEFAULT_OCEAN_POOL_INTERVAL,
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
        interval: int = DEFAULT_OCEAN_POOL_INTERVAL,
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
        interval: int = DEFAULT_OCEAN_POOL_INTERVAL,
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


class OceanWorkersCoordinator(DataUpdateCoordinator[object]):
    """Expose unsupported worker status without an active production call."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: MiningWorkerProvider,
        provider_id: str,
        interval: int = DEFAULT_OCEAN_POOL_INTERVAL,
    ) -> None:
        """Initialize an unconfigured worker coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}.workers"),
            name=f"{DOMAIN}:{provider_id}:ocean-workers",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider

    async def _async_update_data(self) -> object:
        """Always fail conservatively because OCEAN worker contracts are unsupported."""
        raise UpdateFailed(
            MiningPoolUnsupportedError(
                "OCEAN worker/account API is CONTRACT_UNVERIFIED and UNSUPPORTED"
            )
        )

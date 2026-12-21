"""OCEAN pool adapter backed exclusively by Mempool's public REST API."""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime

from ...models.pool import PoolBlock, PoolCapabilitySet, PoolHistory, PoolSnapshot
from ..bitcoin.base import (
    BitcoinProviderConnectionError,
    BitcoinProviderError,
    BitcoinProviderProtocolError,
    BitcoinProviderRateLimitError,
    BitcoinProviderTimeoutError,
    BitcoinProviderUnsupportedError,
)
from ..bitcoin.mempool import MempoolProvider
from .base import (
    MiningPoolConnectionError,
    MiningPoolProtocolError,
    MiningPoolProvider,
    MiningPoolRateLimitError,
    MiningPoolTimeoutError,
    MiningPoolUnsupportedError,
)
from .parser import parse_pool_history, parse_pool_info, parse_recent_blocks

POOLS_3D_ENDPOINT = "/api/v1/mining/pools/3d"
POOL_DETAIL_ENDPOINT = "/api/v1/mining/pool/ocean"
POOL_HISTORY_ENDPOINT = "/api/v1/mining/pool/ocean/hashrate"
POOL_BLOCKS_ENDPOINT = "/api/v1/mining/pool/ocean/blocks"


class OceanPoolProvider(MiningPoolProvider):
    """Read OCEAN pool-level data through one shared Mempool provider."""

    _capabilities = PoolCapabilitySet()

    def __init__(self, mempool: MempoolProvider) -> None:
        """Use, but never own, the selected Mempool provider lifecycle."""
        self._mempool = mempool

    @property
    def capabilities(self) -> PoolCapabilitySet:
        """Return documented pool and unsupported worker capabilities."""
        return self._capabilities

    async def async_get_pool_info(self) -> PoolSnapshot:
        """Fetch 3d pool identity plus documented 24h/1w detail."""
        try:
            pool_list, detail = await asyncio.gather(
                self._mempool.async_get_json(POOLS_3D_ENDPOINT),
                self._mempool.async_get_json(POOL_DETAIL_ENDPOINT),
            )
        except BitcoinProviderError as err:
            _raise_pool_error(err)
        return parse_pool_info(pool_list, datetime.now(UTC), detail)

    async def async_get_pool_history(self) -> PoolHistory:
        """Fetch weekly OCEAN hashrate history."""
        try:
            payload = await self._mempool.async_get_json(POOL_HISTORY_ENDPOINT)
        except BitcoinProviderError as err:
            _raise_pool_error(err)
        return parse_pool_history(payload, datetime.now(UTC))

    async def async_get_recent_blocks(self) -> tuple[PoolBlock, ...]:
        """Fetch the ten most recent OCEAN blocks."""
        try:
            payload = await self._mempool.async_get_json(POOL_BLOCKS_ENDPOINT)
        except BitcoinProviderError as err:
            _raise_pool_error(err)
        return parse_recent_blocks(payload)

    async def async_close(self) -> None:
        """Do nothing because the Mempool provider is lifecycle-owned elsewhere."""

    async def async_get_pool(self) -> PoolSnapshot:
        """Compatibility name for public pool information."""
        return await self.async_get_pool_info()

    async def async_get_history(self) -> PoolHistory:
        """Compatibility name for weekly hashrate history."""
        return await self.async_get_pool_history()

    async def async_get_blocks(self) -> tuple[PoolBlock, ...]:
        """Compatibility name for recent pool blocks."""
        return await self.async_get_recent_blocks()


def _raise_pool_error(err: BitcoinProviderError) -> None:
    if isinstance(err, BitcoinProviderTimeoutError):
        raise MiningPoolTimeoutError("Mempool OCEAN request timed out") from err
    if isinstance(err, BitcoinProviderRateLimitError):
        raise MiningPoolRateLimitError("Mempool OCEAN rate limit reached") from err
    if isinstance(err, BitcoinProviderUnsupportedError):
        raise MiningPoolUnsupportedError(
            "Mempool OCEAN endpoint is unsupported"
        ) from err
    if isinstance(err, BitcoinProviderProtocolError):
        raise MiningPoolProtocolError("Mempool OCEAN response is invalid") from err
    if isinstance(err, BitcoinProviderConnectionError):
        raise MiningPoolConnectionError("Mempool OCEAN connection failed") from err
    raise MiningPoolConnectionError("Mempool OCEAN request failed") from err


OceanProvider = OceanPoolProvider

"""Registry of supported pool-level providers."""

from collections.abc import Callable

from aiohttp import ClientSession

from ..bitcoin.mempool import MempoolProvider
from .base import MiningPoolProvider, MiningWorkerProvider
from .ocean import OceanPoolProvider
from .ocean_worker import OceanWorkerProvider

POOL_PROVIDERS: dict[str, Callable[[MempoolProvider], MiningPoolProvider]] = {
    "ocean": OceanPoolProvider,
}
WORKER_PROVIDERS: dict[str, Callable[[ClientSession], MiningWorkerProvider]] = {
    "ocean": OceanWorkerProvider,
}


def create_pool_provider(provider: str, mempool: MempoolProvider) -> MiningPoolProvider:
    """Create a pool provider around an existing Mempool provider."""
    try:
        factory = POOL_PROVIDERS[provider]
    except KeyError as err:
        raise ValueError(f"unsupported mining pool provider: {provider}") from err
    return factory(mempool)


def create_worker_provider(
    provider: str, session: ClientSession
) -> MiningWorkerProvider:
    """Create an explicitly supported or unsupported worker boundary."""
    try:
        factory = WORKER_PROVIDERS[provider]
    except KeyError as err:
        raise ValueError(f"unsupported mining worker provider: {provider}") from err
    return factory(session)

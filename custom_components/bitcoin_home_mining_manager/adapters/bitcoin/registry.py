"""Registry of supported read-only Bitcoin providers."""

from collections.abc import Callable

from aiohttp import ClientSession

from .mempool import MempoolProvider

PROVIDERS: dict[str, Callable[..., MempoolProvider]] = {
    "mempool": MempoolProvider,
}


def create_provider(
    provider: str, session: ClientSession, base_url: str, **kwargs: object
) -> MempoolProvider:
    """Create one configured provider instance."""
    try:
        factory = PROVIDERS[provider]
    except KeyError as err:
        raise ValueError(f"unsupported Bitcoin provider: {provider}") from err
    return factory(session, base_url, **kwargs)

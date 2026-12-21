"""Shared cache and request behavior tests."""

import asyncio
import json
from pathlib import Path

import pytest
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.base import (
    BitcoinProviderRateLimitError,
    BitcoinProviderTimeoutError,
)
from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.mempool import (
    MempoolProvider,
    normalize_base_url,
)

FIXTURES = Path(__file__).parent / "fixtures" / "mempool"
PRICES = json.loads((FIXTURES / "prices.json").read_text())


async def test_concurrent_and_cached_price_requests_are_deduplicated(
    hass,
    aioclient_mock,
) -> None:
    aioclient_mock.get("https://mempool.invalid/api/v1/prices", json=PRICES)
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")
    first, second = await asyncio.gather(
        provider.async_get_prices(("USD",)),
        provider.async_get_prices(("USD",)),
    )
    third = await provider.async_get_prices(("USD",))

    assert first == second == third
    assert len(aioclient_mock.mock_calls) == 1


async def test_rate_limit_is_typed(hass, aioclient_mock) -> None:
    aioclient_mock.get("https://mempool.invalid/api/v1/prices", status=429, json={})
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")
    with pytest.raises(BitcoinProviderRateLimitError, match="rate limit"):
        await provider.async_get_prices(("USD",))


async def test_timeout_is_typed(hass, aioclient_mock) -> None:
    aioclient_mock.get("https://mempool.invalid/api/v1/prices", exc=TimeoutError)
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")

    with pytest.raises(BitcoinProviderTimeoutError, match="timed out"):
        await provider.async_get_prices(("USD",))


async def test_cancelled_waiter_does_not_cancel_shared_request(
    hass, aioclient_mock, monkeypatch
) -> None:
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")
    started = asyncio.Event()
    release = asyncio.Event()

    async def request(_endpoint: str) -> object:
        started.set()
        await release.wait()
        return PRICES

    monkeypatch.setattr(provider, "_async_request", request)
    waiter = asyncio.create_task(provider.async_get_prices(("USD",)))
    await started.wait()
    waiter.cancel()
    with pytest.raises(asyncio.CancelledError):
        await waiter
    assert len(provider._in_flight) == 1

    release.set()
    await asyncio.gather(*provider._in_flight.values())
    await provider.async_close()


@pytest.mark.parametrize(
    "url",
    [
        "ftp://mempool.invalid",
        "https://user@mempool.invalid",
        "https://mempool.invalid/?token=secret",
    ],
)
def test_base_url_rejects_unsafe_forms(url: str) -> None:
    with pytest.raises(ValueError):
        normalize_base_url(url)


@pytest.mark.parametrize(
    "url",
    [
        "https://mempool.space",
        "https://mempool.space/",
        "https://mempool.space/de/",
    ],
)
def test_public_base_url_ignores_known_frontend_language_path(url: str) -> None:
    assert normalize_base_url(url) == "https://mempool.space"


def test_local_base_url_preserves_reverse_proxy_path() -> None:
    assert (
        normalize_base_url("https://mempool.invalid/proxy/de/")
        == "https://mempool.invalid/proxy/de"
    )

"""Shared cache and request behavior tests."""

import asyncio
import json
from pathlib import Path

import pytest
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.base import (
    BitcoinProviderConnectionError,
    BitcoinProviderProtocolError,
    BitcoinProviderRateLimitError,
    BitcoinProviderTimeoutError,
    BitcoinProviderUnsupportedError,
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


async def test_server_error_is_a_transient_connection_failure(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get("https://mempool.invalid/api/v1/prices", status=500)
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")

    with pytest.raises(BitcoinProviderConnectionError):
        await provider.async_get_prices(("USD",))


async def test_transient_failure_recovers_on_later_request(
    hass, aioclient_mock
) -> None:
    endpoint = "https://mempool.invalid/api/v1/prices"
    aioclient_mock.get(endpoint, status=500)
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")

    with pytest.raises(BitcoinProviderConnectionError):
        await provider.async_get_prices(("USD",))

    aioclient_mock.clear_requests()
    aioclient_mock.get(endpoint, json=PRICES)
    snapshot = await provider.async_get_prices(("USD",))

    assert snapshot.price("USD") == 42000.5


async def test_missing_endpoint_is_typed_as_unsupported(hass, aioclient_mock) -> None:
    aioclient_mock.get("https://mempool.invalid/api/v1/prices", status=404)
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")

    with pytest.raises(BitcoinProviderUnsupportedError):
        await provider.async_get_prices(("USD",))


async def test_invalid_json_is_a_protocol_failure(hass, aioclient_mock) -> None:
    aioclient_mock.get(
        "https://mempool.invalid/api/v1/prices",
        text="{invalid",
        headers={"Content-Type": "application/json"},
    )
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")

    with pytest.raises(BitcoinProviderProtocolError):
        await provider.async_get_prices(("USD",))


async def test_block_height_accepts_text_response(hass, aioclient_mock) -> None:
    aioclient_mock.get(
        "https://mempool.invalid/api/blocks/tip/height",
        text="850000\n",
        headers={"Content-Type": "text/plain"},
    )
    aioclient_mock.get(
        "https://mempool.invalid/api/v1/mining/hashrate/3d",
        json={"currentHashrate": 1, "currentDifficulty": 2},
    )
    aioclient_mock.get("https://mempool.invalid/api/v1/fees/precise", json={})
    aioclient_mock.get("https://mempool.invalid/api/mempool", json={})
    aioclient_mock.get(
        "https://mempool.invalid/api/v1/mining/reward-stats/144", json={}
    )
    aioclient_mock.get("https://mempool.invalid/api/blocks/tip/hash", text="")
    provider = MempoolProvider(async_get_clientsession(hass), "https://mempool.invalid")

    snapshot = await provider.async_get_network()

    assert snapshot.block_height == 850000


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

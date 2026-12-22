"""Asynchronous Mempool REST provider with a shared TTL cache."""

from __future__ import annotations

import asyncio
import hashlib
import json
import logging
import re
from dataclasses import dataclass
from datetime import UTC, datetime
from time import monotonic
from urllib.parse import urlsplit, urlunsplit

from aiohttp import ClientError, ClientResponseError, ClientSession, ClientTimeout

from ...const import DEFAULT_MEMPOOL_CACHE_TTL, DEFAULT_REQUEST_TIMEOUT
from ...models.bitcoin_network import (
    BitcoinDifficultySnapshot,
    BitcoinNetworkSnapshot,
)
from ...models.bitcoin_price import BitcoinPriceSnapshot
from .base import (
    BitcoinProvider,
    BitcoinProviderConnectionError,
    BitcoinProviderError,
    BitcoinProviderProtocolError,
    BitcoinProviderRateLimitError,
    BitcoinProviderTimeoutError,
    BitcoinProviderUnsupportedError,
)
from .parser import parse_difficulty, parse_network, parse_prices

PRICES_ENDPOINT = "/api/v1/prices"
DIFFICULTY_ENDPOINT = "/api/v1/difficulty-adjustment"
HEIGHT_ENDPOINT = "/api/blocks/tip/height"
HASHRATE_ENDPOINT = "/api/v1/mining/hashrate/3d"
FEES_ENDPOINT = "/api/v1/fees/precise"
FEES_RECOMMENDED_ENDPOINT = "/api/v1/fees/recommended"
MEMPOOL_ENDPOINT = "/api/mempool"
REWARD_STATS_ENDPOINT = "/api/v1/mining/reward-stats/144"
TIP_HASH_ENDPOINT = "/api/blocks/tip/hash"
_LOGGER = logging.getLogger(__name__)


@dataclass(slots=True)
class _CacheValue:
    value: object
    created_at: float


class MempoolProvider(BitcoinProvider):
    """Fetch documented Mempool endpoints without retaining raw responses."""

    def __init__(
        self,
        session: ClientSession,
        base_url: str,
        request_timeout: float = DEFAULT_REQUEST_TIMEOUT,
        cache_ttl: float = DEFAULT_MEMPOOL_CACHE_TTL,
    ) -> None:
        """Initialize one independently cached provider instance."""
        if request_timeout <= 0 or cache_ttl < 0:
            raise ValueError("timeouts and cache TTL must be positive")
        self._session = session
        self.base_url = normalize_base_url(base_url)
        self.provider_instance_id = provider_instance_id(self.base_url)
        self._timeout = request_timeout
        self._cache_ttl = cache_ttl
        self._cache: dict[str, _CacheValue] = {}
        self._in_flight: dict[str, asyncio.Task[object]] = {}
        self._closed = False

    async def async_get_prices(
        self, currencies: tuple[str, ...]
    ) -> BitcoinPriceSnapshot:
        """Fetch or reuse the public price endpoint."""
        payload = await self._async_cached_get(PRICES_ENDPOINT)
        return parse_prices(payload, currencies, datetime.now(UTC))

    async def async_get_network(self) -> BitcoinNetworkSnapshot:
        """Fetch current height and the documented 3-day hashrate response."""
        height, mining = await asyncio.gather(
            self._async_cached_get(HEIGHT_ENDPOINT),
            self._async_cached_get(HASHRATE_ENDPOINT),
        )
        fees, mempool, rewards, tip_hash = await asyncio.gather(
            self._async_optional_get(
                (
                    FEES_ENDPOINT,
                    FEES_RECOMMENDED_ENDPOINT,
                )
            ),
            self._async_optional_get(MEMPOOL_ENDPOINT),
            self._async_optional_get(REWARD_STATS_ENDPOINT),
            self._async_optional_get(TIP_HASH_ENDPOINT),
        )
        block = None
        if isinstance(tip_hash, str) and re.fullmatch(r"[0-9a-fA-F]{64}", tip_hash):
            block = await self._async_optional_get(f"/api/v1/block/{tip_hash.strip()}")
        return parse_network(
            height,
            mining,
            datetime.now(UTC),
            fees_payload=fees,
            mempool_payload=mempool,
            reward_payload=rewards,
            block_payload=block,
        )

    async def async_get_difficulty(self) -> BitcoinDifficultySnapshot:
        """Fetch the documented difficulty-adjustment estimate."""
        payload = await self._async_cached_get(DIFFICULTY_ENDPOINT)
        return parse_difficulty(payload, datetime.now(UTC))

    async def async_get_json(self, endpoint: str) -> object:
        """Fetch a relative Mempool JSON endpoint through the shared cache."""
        if (
            not endpoint.startswith("/")
            or endpoint.startswith("//")
            or "?" in endpoint
            or "#" in endpoint
            or "\\" in endpoint
            or any(segment in {".", ".."} for segment in endpoint.split("/"))
        ):
            raise ValueError("endpoint must be an absolute relative API path")
        return await self._async_cached_get(endpoint)

    async def _async_optional_get(
        self, endpoint: str | tuple[str, ...]
    ) -> object | None:
        """Fetch optional metrics, falling back only for unsupported endpoints."""
        endpoints = (endpoint,) if isinstance(endpoint, str) else endpoint
        for current in endpoints:
            try:
                return await self._async_cached_get(current)
            except BitcoinProviderUnsupportedError:
                continue
            except BitcoinProviderError:
                return None
        return None

    async def async_close(self) -> None:
        """Cancel all in-flight cache population work."""
        self._closed = True
        tasks = tuple(self._in_flight.values())
        for task in tasks:
            task.cancel()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        self._in_flight.clear()
        self._cache.clear()

    async def _async_cached_get(self, endpoint: str) -> object:
        """Return a fresh cached response while deduplicating concurrent GETs."""
        if self._closed:
            raise BitcoinProviderConnectionError("provider is closed")
        now = monotonic()
        cached = self._cache.get(endpoint)
        if cached is not None and now - cached.created_at < self._cache_ttl:
            return cached.value
        task = self._in_flight.get(endpoint)
        if task is None:
            task = asyncio.create_task(self._async_request(endpoint))
            self._in_flight[endpoint] = task
        try:
            value = await asyncio.shield(task)
        finally:
            if task.done() and self._in_flight.get(endpoint) is task:
                self._in_flight.pop(endpoint, None)
        if self._closed:
            raise BitcoinProviderConnectionError("provider closed during request")
        self._cache[endpoint] = _CacheValue(value, monotonic())
        return value

    async def _async_request(self, endpoint: str) -> object:
        """Issue one request and apply bounded, secret-safe error translation."""
        try:
            async with self._session.get(
                f"{self.base_url}{endpoint}",
                timeout=ClientTimeout(total=self._timeout),
            ) as response:
                content_type = response.headers.get("Content-Type", "").partition(";")[
                    0
                ]
                _LOGGER.debug(
                    "Mempool response provider=mempool endpoint=%s status=%s "
                    "content_type=%s",
                    endpoint,
                    response.status,
                    content_type or "unknown",
                )
                if response.status == 429:
                    raise BitcoinProviderRateLimitError("Mempool rate limit reached")
                if response.status in (404, 410):
                    raise BitcoinProviderUnsupportedError(
                        f"Mempool endpoint is unsupported: HTTP {response.status}"
                    )
                response.raise_for_status()
                try:
                    if endpoint in (HEIGHT_ENDPOINT, TIP_HASH_ENDPOINT):
                        text = (await response.text()).strip()
                        try:
                            return json.loads(text)
                        except json.JSONDecodeError:
                            return text
                    return await response.json(content_type=None)
                except (TypeError, ValueError) as err:
                    _LOGGER.debug(
                        "Mempool parser failure provider=mempool endpoint=%s "
                        "status=%s content_type=%s parser=json error=%s",
                        endpoint,
                        response.status,
                        content_type or "unknown",
                        type(err).__name__,
                    )
                    raise BitcoinProviderProtocolError(
                        "Mempool returned invalid JSON"
                    ) from err
        except asyncio.CancelledError:
            raise
        except TimeoutError as err:
            raise BitcoinProviderTimeoutError("Mempool request timed out") from err
        except BitcoinProviderConnectionError:
            raise
        except BitcoinProviderProtocolError:
            raise
        except BitcoinProviderUnsupportedError:
            raise
        except ClientResponseError as err:
            _LOGGER.debug(
                "Mempool HTTP failure provider=mempool endpoint=%s status=%s error=%s",
                endpoint,
                err.status,
                type(err).__name__,
            )
            raise BitcoinProviderConnectionError(
                f"Mempool HTTP request failed with status {err.status}"
            ) from err
        except ClientError as err:
            _LOGGER.debug(
                "Mempool connection failure provider=mempool endpoint=%s error=%s",
                endpoint,
                type(err).__name__,
            )
            raise BitcoinProviderConnectionError("Mempool connection failed") from err


def normalize_base_url(value: str) -> str:
    """Normalize a public or local Mempool base URL without credentials."""
    raw = value.strip().rstrip("/")
    parts = urlsplit(raw)
    if parts.scheme not in {"http", "https"} or not parts.netloc:
        raise ValueError("base URL must be an absolute HTTP(S) URL")
    if parts.username is not None or parts.password is not None:
        raise ValueError("credentials in base URL are not supported")
    if parts.query or parts.fragment:
        raise ValueError("base URL must not contain a query or fragment")
    path = parts.path.rstrip("/")
    hostname = parts.hostname
    if hostname is None:
        raise ValueError("base URL must contain a hostname")
    port = f":{parts.port}" if parts.port is not None else ""
    netloc = f"{hostname.lower()}{port}"
    if ":" in hostname and not hostname.startswith("["):
        netloc = f"[{hostname.lower()}]{port}"
    if (
        hostname.lower() == "mempool.space"
        and parts.port in (None, 443)
        and path.lower() == "/de"
    ):
        path = ""
    return urlunsplit((parts.scheme.lower(), netloc, path, "", "")).rstrip("/")


def provider_instance_id(base_url: str) -> str:
    """Build a stable identifier from the normalized endpoint."""
    digest = hashlib.sha256(normalize_base_url(base_url).encode("utf-8")).hexdigest()
    return f"mempool-{digest[:20]}"

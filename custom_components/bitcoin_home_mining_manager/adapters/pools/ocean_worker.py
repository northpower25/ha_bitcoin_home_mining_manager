"""Read-only OCEAN worker/account provider."""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from time import monotonic
from urllib.parse import quote, urlsplit, urlunsplit

from aiohttp import ClientError, ClientResponseError, ClientSession, ClientTimeout

from ...const import DEFAULT_REQUEST_TIMEOUT
from ...models.pool import PoolCapabilitySet, PoolContractStatus
from ...models.pool_account import PoolAccountSnapshot
from ...models.pool_worker import PoolWorkerSnapshot
from .base import (
    MiningPoolConnectionError,
    MiningPoolProtocolError,
    MiningPoolRateLimitError,
    MiningPoolTimeoutError,
    MiningPoolUnsupportedError,
    MiningWorkerProvider,
)
from .ocean_worker_parser import parse_account_snapshot, parse_worker_snapshots

DEFAULT_OCEAN_API_URL = "https://api.ocean.xyz"
DEFAULT_RATE_LIMIT_SECONDS = 1.0
MAX_RETRY_AFTER_SECONDS = 3600.0


class OceanWorkerProvider(MiningWorkerProvider):
    """Read OCEAN account and worker data with bounded, unauthenticated GETs."""

    capabilities = PoolCapabilitySet(
        account=PoolContractStatus.DOCUMENTED,
        workers=PoolContractStatus.DOCUMENTED,
    )

    def __init__(
        self,
        session: ClientSession,
        base_url: str = DEFAULT_OCEAN_API_URL,
        request_timeout: float = DEFAULT_REQUEST_TIMEOUT,
        rate_limit_seconds: float = DEFAULT_RATE_LIMIT_SECONDS,
    ) -> None:
        """Initialize without credentials or ownership of the Home Assistant session."""
        if request_timeout <= 0 or rate_limit_seconds < 0:
            raise ValueError("timeout must be positive and rate limit non-negative")
        self._session = session
        self._base_url = _normalize_base_url(base_url)
        self._timeout = request_timeout
        self._rate_limit_seconds = rate_limit_seconds
        self._next_request_at = 0.0
        self._throttle_lock = asyncio.Lock()
        self._closed = False

    async def async_get_account(self, account_id: str) -> PoolAccountSnapshot:
        """Fetch the live-confirmed hashrate view for one OCEAN username."""
        encoded_id = _encoded_account_id(account_id)
        hashrate = await self._async_get(f"/v1/user_hashrate/{encoded_id}")
        try:
            return parse_account_snapshot(hashrate, None, account_id, datetime.now(UTC))
        except ValueError as err:
            raise MiningPoolProtocolError("OCEAN account response is invalid") from err

    async def async_get_workers(
        self, account_id: str
    ) -> tuple[PoolWorkerSnapshot, ...]:
        """Fetch and normalize OCEAN's full worker hashrate response."""
        payload = await self._async_get(
            f"/v1/user_hashrate_full/{_encoded_account_id(account_id)}"
        )
        try:
            return parse_worker_snapshots(payload, account_id)
        except ValueError as err:
            raise MiningPoolProtocolError("OCEAN worker response is invalid") from err

    async def async_close(self) -> None:
        """Mark the adapter closed without closing the shared session."""
        self._closed = True

    async def _async_get(self, endpoint: str) -> object:
        if self._closed:
            raise MiningPoolConnectionError("OCEAN provider is closed")
        await self._async_throttle()
        try:
            async with self._session.get(
                f"{self._base_url}{endpoint}",
                timeout=ClientTimeout(total=self._timeout),
            ) as response:
                if response.status == 429:
                    retry_after = _retry_after_seconds(
                        response.headers.get("Retry-After")
                    )
                    if retry_after is not None:
                        self._next_request_at = max(
                            self._next_request_at, monotonic() + retry_after
                        )
                    raise MiningPoolRateLimitError(
                        "OCEAN rate limit reached", retry_after=retry_after
                    )
                if response.status in (401, 403, 404, 410):
                    raise MiningPoolUnsupportedError(
                        f"OCEAN endpoint is unsupported: HTTP {response.status}"
                    )
                response.raise_for_status()
                try:
                    return await response.json(content_type=None)
                except (TypeError, ValueError) as err:
                    raise MiningPoolProtocolError(
                        "OCEAN returned invalid JSON"
                    ) from err
        except asyncio.CancelledError:
            raise
        except TimeoutError as err:
            raise MiningPoolTimeoutError("OCEAN request timed out") from err
        except (
            MiningPoolRateLimitError,
            MiningPoolProtocolError,
            MiningPoolUnsupportedError,
        ):
            raise
        except ClientResponseError as err:
            raise MiningPoolConnectionError(
                f"OCEAN request failed with status {err.status}"
            ) from err
        except ClientError as err:
            raise MiningPoolConnectionError("OCEAN connection failed") from err

    async def _async_throttle(self) -> None:
        async with self._throttle_lock:
            delay = self._next_request_at - monotonic()
            if delay > 0:
                await asyncio.sleep(delay)
            self._next_request_at = monotonic() + self._rate_limit_seconds


def _encoded_account_id(account_id: str) -> str:
    if not account_id.strip() or account_id != account_id.strip():
        raise ValueError("OCEAN account ID must be non-empty and trimmed")
    return quote(account_id, safe="")


def _normalize_base_url(value: str) -> str:
    parts = urlsplit(value.strip().rstrip("/"))
    if parts.scheme not in {"http", "https"} or not parts.netloc:
        raise ValueError("OCEAN base URL must be an absolute HTTP(S) URL")
    if parts.username is not None or parts.password is not None:
        raise ValueError("credentials in OCEAN base URL are not supported")
    if parts.query or parts.fragment:
        raise ValueError("OCEAN base URL must not contain a query or fragment")
    hostname = parts.hostname
    if hostname is None:
        raise ValueError("OCEAN base URL must contain a hostname")
    port = f":{parts.port}" if parts.port is not None else ""
    netloc = f"{hostname.lower()}{port}"
    if ":" in hostname and not hostname.startswith("["):
        netloc = f"[{hostname.lower()}]{port}"
    return urlunsplit(
        (parts.scheme.lower(), netloc, parts.path.rstrip("/"), "", "")
    ).rstrip("/")


def _retry_after_seconds(value: str | None) -> float | None:
    """Parse numeric or HTTP-date Retry-After and bound the delay."""
    if value is None:
        return None
    try:
        delay = float(value)
    except ValueError:
        try:
            retry_at = parsedate_to_datetime(value)
            if retry_at.tzinfo is None:
                retry_at = retry_at.replace(tzinfo=UTC)
            delay = (retry_at.astimezone(UTC) - datetime.now(UTC)).total_seconds()
        except (TypeError, ValueError, OverflowError):
            return None
    if not 0 <= delay <= MAX_RETRY_AFTER_SECONDS:
        return None
    return delay


OceanWorkerAdapter = OceanWorkerProvider

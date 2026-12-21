"""Offline OCEAN account coordinator failure and recovery tests."""

import asyncio
import json
from datetime import UTC, datetime
from pathlib import Path

import pytest
from homeassistant.helpers.update_coordinator import UpdateFailed

from custom_components.bitcoin_home_mining_manager.adapters.pools import (
    MiningPoolRateLimitError,
    ocean_worker_parser,
)
from custom_components.bitcoin_home_mining_manager.coordinators import (
    OceanWorkersCoordinator,
)

FIXTURES = Path(__file__).parent / "fixtures" / "ocean"
NOW = datetime(2025, 1, 27, tzinfo=UTC)


class FakeWorkerProvider:
    """Deterministic worker provider with controllable outcomes."""

    def __init__(self) -> None:
        self.failures = 0
        self.cancel = False
        self.retry_after: float | None = None

    async def async_get_account(self, account_id: str):
        if self.cancel:
            raise asyncio.CancelledError
        if self.failures:
            self.failures -= 1
            raise MiningPoolRateLimitError("rate limited", retry_after=self.retry_after)
        payload = json.loads((FIXTURES / "account_hashrate.json").read_text())
        return ocean_worker_parser.parse_account_snapshot(
            payload, None, account_id, NOW
        )

    async def async_get_workers(self, account_id: str):
        payload = json.loads((FIXTURES / "workers.json").read_text())
        return ocean_worker_parser.parse_worker_snapshots(payload, account_id)

    async def async_close(self) -> None:
        return None


async def test_account_coordinator_backs_off_and_recovers(hass) -> None:
    provider = FakeWorkerProvider()
    provider.failures = 1
    coordinator = OceanWorkersCoordinator(
        hass, provider, "ocean-account:test", "wallet", interval=60
    )

    with pytest.raises(UpdateFailed):
        await coordinator._async_update_data()
    assert coordinator.update_interval.total_seconds() == 120

    data = await coordinator._async_update_data()

    assert len(data.workers) == 2
    assert coordinator.update_interval.total_seconds() == 60


async def test_account_coordinator_preserves_cancellation(hass) -> None:
    provider = FakeWorkerProvider()
    provider.cancel = True
    coordinator = OceanWorkersCoordinator(
        hass, provider, "ocean-account:test", "wallet"
    )

    with pytest.raises(asyncio.CancelledError):
        await coordinator._async_update_data()


async def test_account_coordinator_retains_stale_data_until_recovery(hass) -> None:
    provider = FakeWorkerProvider()
    coordinator = OceanWorkersCoordinator(
        hass, provider, "ocean-account:test", "wallet"
    )
    await coordinator.async_refresh()
    stale = coordinator.data
    provider.failures = 1

    await coordinator.async_refresh()

    assert coordinator.last_update_success is False
    assert coordinator.data is stale
    assert coordinator.update_interval.total_seconds() == 120

    await coordinator.async_refresh()

    assert coordinator.last_update_success is True
    assert coordinator.update_interval.total_seconds() == 60


async def test_account_coordinator_honors_bounded_retry_after(hass) -> None:
    provider = FakeWorkerProvider()
    provider.failures = 1
    provider.retry_after = 300
    coordinator = OceanWorkersCoordinator(
        hass, provider, "ocean-account:test", "wallet", interval=60
    )

    with pytest.raises(UpdateFailed):
        await coordinator._async_update_data()

    assert coordinator.update_interval.total_seconds() == 300

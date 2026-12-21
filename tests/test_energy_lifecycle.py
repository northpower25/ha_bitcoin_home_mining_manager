"""Focused lifecycle tests for event-driven read-only energy coordination."""

import asyncio
from unittest.mock import AsyncMock

from custom_components.bitcoin_home_mining_manager.adapters.energy.base import (
    EnergyAdapter,
)
from custom_components.bitcoin_home_mining_manager.coordinators.energy import (
    EnergyCoordinator,
)


class CountingAdapter(EnergyAdapter[int]):
    """Adapter used to assert bounded coordinator behavior."""

    def __init__(self) -> None:
        self.reads = 0
        self.active = 0
        self.max_active = 0
        self.listener = None
        self.entered = asyncio.Event()
        self.release = asyncio.Event()
        self.close = AsyncMock()

    async def async_get_snapshot(self) -> int:
        self.reads += 1
        self.active += 1
        self.max_active = max(self.max_active, self.active)
        self.entered.set()
        try:
            await self.release.wait()
            return self.reads
        finally:
            self.active -= 1

    async def async_start(self, listener) -> None:
        self.listener = listener

    async def async_close(self) -> None:
        await self.close()


async def test_coordinator_coalesces_events_and_has_no_overlap(hass) -> None:
    adapter = CountingAdapter()
    coordinator = EnergyCoordinator(hass, adapter, "test")
    start = asyncio.create_task(coordinator.async_start())
    await adapter.entered.wait()

    assert adapter.listener is not None
    for _ in range(5):
        adapter.listener()
    assert adapter.reads == 1

    adapter.release.set()
    await start
    await hass.async_block_till_done()

    assert coordinator.data in (1, 2)
    assert adapter.max_active == 1
    assert adapter.reads <= 2

    await coordinator.async_stop()
    adapter.close.assert_awaited_once()


async def test_coordinator_stop_cancels_queued_read(hass) -> None:
    adapter = CountingAdapter()
    coordinator = EnergyCoordinator(hass, adapter, "test")
    start = asyncio.create_task(coordinator.async_start())
    await adapter.entered.wait()

    await coordinator.async_stop()
    assert adapter.active == 0
    await asyncio.gather(start, return_exceptions=True)

"""Bounded event-driven coordinator for read-only energy data."""

import asyncio
import logging
from datetime import timedelta
from typing import Generic, TypeVar

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from ..adapters.energy.base import EnergyAdapter, EnergyAdapterError
from ..const import DOMAIN

EnergyDataT = TypeVar("EnergyDataT")
DEFAULT_ENERGY_READ_TIMEOUT = 10.0


class EnergyCoordinator(  # noqa: UP046
    DataUpdateCoordinator[EnergyDataT], Generic[EnergyDataT]
):
    """Coalesce source events while ensuring at most one read is active."""

    def __init__(
        self,
        hass: HomeAssistant,
        adapter: EnergyAdapter[EnergyDataT],
        provider_id: str,
        *,
        update_interval: timedelta | int | None = None,
        read_timeout: float = DEFAULT_ENERGY_READ_TIMEOUT,
    ) -> None:
        """Initialize a bounded event-driven energy coordinator."""
        if read_timeout <= 0:
            raise ValueError("read_timeout must be positive")
        super().__init__(
            hass,
            logger=logging.getLogger(f"{__name__}.{provider_id}"),
            name=f"{DOMAIN}:{provider_id}:energy",
            update_interval=(
                timedelta(seconds=update_interval)
                if isinstance(update_interval, int)
                else update_interval
            ),
        )
        self.adapter = adapter
        self.provider = adapter
        self.read_timeout = read_timeout
        self._event_task: asyncio.Task[None] | None = None
        self._event_pending = False
        self._started = False

    async def _async_update_data(self) -> EnergyDataT:
        """Read once with a strict timeout."""
        try:
            async with asyncio.timeout(self.read_timeout):
                return await self.adapter.async_get_snapshot()
        except EnergyAdapterError as err:
            raise UpdateFailed(type(err).__name__) from err
        except TimeoutError as err:
            raise UpdateFailed("energy source read timed out") from err

    async def async_start(self) -> None:
        """Start source listeners and perform one initial refresh."""
        if not self._started:
            await self.adapter.async_start(self._source_changed)
            self._started = True
        self._event_pending = True
        task = self._event_task
        if task is None or task.done():
            self._event_task = self.hass.async_create_task(self._async_process_events())
            task = self._event_task
        await asyncio.shield(task)

    def _source_changed(self) -> None:
        """Coalesce events to one queued task, retaining at most latest state."""
        if not self._started:
            return
        self._event_pending = True
        task = self._event_task
        if task is not None and not task.done():
            return
        self._event_task = self.hass.async_create_task(self._async_process_events())

    async def _async_process_events(self) -> None:
        """Drain the coalesced event flag without overlapping refreshes."""
        try:
            while self._event_pending:
                self._event_pending = False
                await self.async_refresh()
        finally:
            self._event_task = None

    async def async_stop(self) -> None:
        """Cancel queued work before detaching source listeners."""
        self._started = False
        self._event_pending = False
        task = self._event_task
        if task is not None and task is not asyncio.current_task():
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)
        self._event_task = None
        await self.adapter.async_close()

    async def async_shutdown(self) -> None:
        """Compatibility teardown name."""
        await self.async_stop()

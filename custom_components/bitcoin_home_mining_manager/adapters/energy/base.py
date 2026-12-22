"""Read-only energy adapter boundary."""

from abc import ABC, abstractmethod
from collections.abc import Callable
from typing import Generic, TypeVar

EnergyDataT = TypeVar("EnergyDataT")
EnergyAdapterListener = Callable[[], None]


class EnergyAdapterError(Exception):
    """Base error for a configured energy source."""


class EnergyAdapterUnavailableError(EnergyAdapterError):
    """The configured source is currently unavailable."""


class EnergyAdapterProtocolError(EnergyAdapterError):
    """The configured source returned unsupported data."""


class EnergyAdapter(ABC, Generic[EnergyDataT]):  # noqa: UP046
    """Boundary for an explicitly configured, read-only energy source."""

    @abstractmethod
    async def async_get_snapshot(self) -> EnergyDataT:
        """Read the source's current normalized value."""

    @abstractmethod
    async def async_start(self, listener: EnergyAdapterListener) -> None:
        """Start source listeners."""

    @abstractmethod
    async def async_close(self) -> None:
        """Stop listeners and release owned work."""

    async def async_read(self) -> EnergyDataT:
        """Compatibility alias for consumers using read terminology."""
        return await self.async_get_snapshot()

    async def async_unload(self) -> None:
        """Compatibility alias for integration teardown."""
        await self.async_close()

    async def async_subscribe(self, listener: EnergyAdapterListener) -> None:
        """Start listening for consumers that use subscription terminology."""
        await self.async_start(listener)

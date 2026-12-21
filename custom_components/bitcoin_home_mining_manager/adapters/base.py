"""Read-only miner adapter contract."""

from abc import ABC, abstractmethod

from ..models import CapabilitySet, MinerIdentity, MinerSnapshot


class MinerAdapter(ABC):
    """Asynchronous provider interface containing no command methods."""

    @abstractmethod
    async def async_probe(self) -> MinerIdentity:
        """Probe the miner and return its normalized identity."""

    @abstractmethod
    async def async_get_snapshot(self) -> MinerSnapshot:
        """Fetch and normalize the current miner state."""

    @abstractmethod
    async def async_get_capabilities(self) -> CapabilitySet:
        """Return the capability declarations backed by the provider."""

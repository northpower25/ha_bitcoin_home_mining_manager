"""Registry of supported firmware adapter families."""

from collections.abc import Callable
from typing import Any

from aiohttp import ClientSession

from ..const import FIRMWARE_AXEOS
from ..models import MinerUnsupportedFirmwareError
from .axeos import AxeOSAdapter
from .base import MinerAdapter

AdapterFactory = Callable[[ClientSession, str], MinerAdapter]

_ADAPTERS: dict[str, AdapterFactory] = {
    FIRMWARE_AXEOS: lambda session, host: AxeOSAdapter(session, host)
}


def register_adapter(firmware_family: str, factory: AdapterFactory) -> None:
    """Register an explicitly implemented adapter family."""
    normalized = firmware_family.casefold()
    if normalized in _ADAPTERS:
        raise ValueError(f"adapter already registered: {firmware_family}")
    _ADAPTERS[normalized] = factory


def create_adapter(
    firmware_family: str, session: ClientSession, host: str
) -> MinerAdapter:
    """Create an adapter only for a proven, registered firmware family."""
    try:
        factory = _ADAPTERS[firmware_family.casefold()]
    except KeyError as err:
        raise MinerUnsupportedFirmwareError(
            f"unsupported firmware family: {firmware_family}"
        ) from err
    return factory(session, host)


def supported_firmware_families() -> tuple[str, ...]:
    """Return registered firmware families."""
    return tuple(sorted(_ADAPTERS))

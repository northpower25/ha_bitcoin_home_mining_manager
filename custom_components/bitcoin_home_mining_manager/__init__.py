"""Bitcoin Home Mining Manager integration."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .adapters import create_adapter
from .const import (
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_MINER_ID,
    CONF_SCAN_INTERVAL,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
)
from .coordinator import MinerDataUpdateCoordinator
from .device_manager import DeviceManager
from .models import (
    MinerConnectionError,
    MinerIdentityConflictError,
    MinerProtocolError,
    MinerTimeoutError,
)

PLATFORMS = (Platform.SENSOR, Platform.BINARY_SENSOR)


@dataclass(slots=True)
class RuntimeData:
    """Typed runtime state for one config entry."""

    coordinator: MinerDataUpdateCoordinator
    device_manager: DeviceManager
    remove_update_listener: Callable[[], None]


@dataclass(slots=True)
class IntegrationData:
    """Mutable runtime state scoped to one Home Assistant instance."""

    device_manager: DeviceManager
    entries: dict[str, RuntimeData]


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Initialize integration-wide, instance-local storage."""
    hass.data.setdefault(
        DOMAIN, IntegrationData(device_manager=DeviceManager(), entries={})
    )
    return True


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry[RuntimeData]
) -> bool:
    """Set up one miner and its entities."""
    integration: IntegrationData = hass.data[DOMAIN]
    adapter = create_adapter(
        entry.data[CONF_FIRMWARE_FAMILY],
        async_get_clientsession(hass),
        entry.data[CONF_HOST],
    )
    try:
        identity = await adapter.async_probe()
    except (MinerConnectionError, MinerProtocolError, MinerTimeoutError) as err:
        raise ConfigEntryNotReady("miner is not ready") from err
    if identity.miner_id != entry.data[CONF_MINER_ID]:
        raise MinerIdentityConflictError(
            "configured endpoint now identifies another miner"
        )
    integration.device_manager.register(entry.entry_id, entry.data[CONF_HOST], identity)
    coordinator = MinerDataUpdateCoordinator(
        hass,
        adapter,
        identity.miner_id,
        entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL),
    )
    try:
        await coordinator.async_config_entry_first_refresh()
        runtime = RuntimeData(
            coordinator,
            integration.device_manager,
            entry.add_update_listener(async_reload_entry),
        )
        entry.runtime_data = runtime
        integration.entries[entry.entry_id] = runtime
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except Exception:
        integration.device_manager.unregister(entry.entry_id)
        integration.entries.pop(entry.entry_id, None)
        await coordinator.async_shutdown()
        raise
    return True


async def async_unload_entry(
    hass: HomeAssistant, entry: ConfigEntry[RuntimeData]
) -> bool:
    """Unload one miner without affecting other config entries."""
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    integration: IntegrationData = hass.data[DOMAIN]
    integration.device_manager.unregister(entry.entry_id)
    integration.entries.pop(entry.entry_id, None)
    await entry.runtime_data.coordinator.async_shutdown()
    entry.runtime_data.remove_update_listener()
    return True


async def async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Apply changed options by cleanly reloading one miner."""
    await hass.config_entries.async_reload(entry.entry_id)

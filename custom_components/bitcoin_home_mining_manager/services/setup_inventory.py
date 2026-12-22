"""Read-only inventory of existing guided-setup dependencies."""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant

from ..const import (
    CONF_ENTRY_TYPE,
    CONF_MINER_ID,
    CONF_OCEAN_ACCOUNT_ID,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_TARIFF_ID,
    DOMAIN,
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_OCEAN,
    ENTRY_TYPE_POOL_ACCOUNT,
    LEGACY_CONF_ENTRY_TYPE,
)


class InventoryStatus(StrEnum):
    """Whether an existing entry can currently be reused."""

    LOADED = "loaded"
    UNLOADED = "unloaded"
    ERROR = "error"
    UNKNOWN = "unknown"


@dataclass(frozen=True, slots=True)
class InventoryEntry:
    """Sanitized information about one existing provider entry."""

    entry_id: str
    provider_type: str
    stable_identity: str
    display_name: str
    status: InventoryStatus
    capabilities: tuple[str, ...]
    dependencies: tuple[str, ...]

    @property
    def reusable(self) -> bool:
        """Return whether the entry currently represents a loaded provider."""
        return self.status is InventoryStatus.LOADED


def inventory_entries(hass: HomeAssistant) -> tuple[InventoryEntry, ...]:
    """Inventory integration entries without exposing connection data."""
    return tuple(
        sorted(
            (_inventory_entry(entry) for entry in hass.config_entries.async_entries(DOMAIN)),
            key=lambda item: (item.provider_type, item.display_name, item.entry_id),
        )
    )


def entries_for_provider(
    inventory: tuple[InventoryEntry, ...], provider_type: str
) -> tuple[InventoryEntry, ...]:
    """Return entries for one normalized provider identity."""
    return tuple(
        entry
        for entry in inventory
        if entry.provider_type == provider_type
    )


def _inventory_entry(entry: ConfigEntry) -> InventoryEntry:
    provider_type = str(
        entry.data.get(
            CONF_ENTRY_TYPE,
            entry.data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
        )
    )
    if provider_type == ENTRY_TYPE_OCEAN:
        provider_type = ENTRY_TYPE_POOL_ACCOUNT
    return InventoryEntry(
        entry_id=entry.entry_id,
        provider_type=provider_type,
        stable_identity=_stable_identity(entry, provider_type),
        display_name=entry.title or provider_type,
        status=_entry_status(entry),
        capabilities=_capabilities(provider_type),
        dependencies=_dependencies(provider_type),
    )


def _entry_status(entry: ConfigEntry) -> InventoryStatus:
    if entry.state is ConfigEntryState.LOADED:
        return InventoryStatus.LOADED
    state_name = str(entry.state).lower()
    if "error" in state_name or "failed" in state_name:
        return InventoryStatus.ERROR
    if entry.state is ConfigEntryState.NOT_LOADED:
        return InventoryStatus.UNLOADED
    return InventoryStatus.UNKNOWN


def _stable_identity(entry: ConfigEntry, provider_type: str) -> str:
    fields = {
        ENTRY_TYPE_MINER: CONF_MINER_ID,
        ENTRY_TYPE_MEMPOOL: CONF_PROVIDER_INSTANCE_ID,
        ENTRY_TYPE_POOL_ACCOUNT: CONF_PROVIDER_INSTANCE_ID,
        ENTRY_TYPE_ENERGY: CONF_TARIFF_ID,
    }
    value = entry.data.get(fields.get(provider_type, CONF_PROVIDER_INSTANCE_ID))
    if not isinstance(value, str):
        value = entry.data.get(CONF_PROVIDER_INSTANCE_ID, entry.unique_id)
    return str(value or entry.entry_id)


def _capabilities(provider_type: str) -> tuple[str, ...]:
    capabilities = {
        ENTRY_TYPE_MINER: ("telemetry",),
        ENTRY_TYPE_MEMPOOL: ("bitcoin_price",),
        ENTRY_TYPE_POOL_ACCOUNT: ("public_pool_data",),
        ENTRY_TYPE_ENERGY: ("tariff",),
    }
    return capabilities.get(provider_type, ())


def _dependencies(provider_type: str) -> tuple[str, ...]:
    if provider_type == ENTRY_TYPE_POOL_ACCOUNT:
        return (ENTRY_TYPE_MEMPOOL,)
    return ()

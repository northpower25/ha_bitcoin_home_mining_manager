"""Connection status entities for a miner."""

from __future__ import annotations

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import OceanRuntimeData, RuntimeData
from .const import DOMAIN, ENTRY_TYPE_OCEAN, ENTRY_TYPE_POOL_ACCOUNT
from .coordinator import MinerDataUpdateCoordinator
from .models import MinerConnectionState

AVAILABILITY = BinarySensorEntityDescription(
    key="miner_online",
    translation_key="miner_online",
    device_class=BinarySensorDeviceClass.CONNECTIVITY,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[RuntimeData | OceanRuntimeData],
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Add only connection states that can be proven."""
    if _provider_type(entry.data) in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN):
        runtime = entry.runtime_data
        assert isinstance(runtime, OceanRuntimeData)
        entities = [OceanPoolAvailability(runtime)]
        if runtime.account is not None:
            entities.append(OceanApiAvailability(runtime))
        async_add_entities(entities)
        return
    coordinator = entry.runtime_data.coordinator
    entities: list[BinarySensorEntity] = [MinerConnectivity(coordinator)]
    if coordinator.data.stratum_connected is not None:
        entities.append(MinerPoolState(coordinator, "stratum_connected"))
    if coordinator.data.using_fallback_pool is not None:
        entities.append(MinerPoolState(coordinator, "using_fallback_pool"))
    async_add_entities(entities)


class MinerConnectivity(CoordinatorEntity, BinarySensorEntity):
    """Report miner connectivity separately from entity availability."""

    _attr_has_entity_name = True
    entity_description = AVAILABILITY

    def __init__(self, coordinator: MinerDataUpdateCoordinator) -> None:
        """Initialize the device-associated entity."""
        super().__init__(coordinator)
        identity = coordinator.data.identity
        self._attr_unique_id = f"{identity.miner_id}:online"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, identity.miner_id)},
            "manufacturer": identity.manufacturer,
            "model": identity.model,
            "sw_version": identity.firmware_version,
        }

    @property
    def available(self) -> bool:
        """Retain recent known connectivity through a short provider outage."""
        return (
            super().available or self.coordinator.has_recent_data
        ) and self.coordinator.data.connection_state is not MinerConnectionState.UNKNOWN

    @property
    def is_on(self) -> bool | None:
        """Return the normalized connectivity state."""
        state = self.coordinator.data.connection_state
        if state is MinerConnectionState.UNKNOWN:
            return None
        return state is MinerConnectionState.ONLINE


class MinerPoolState(CoordinatorEntity, BinarySensorEntity):
    """Expose explicit read-only firmware pool state."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: MinerDataUpdateCoordinator, field: str) -> None:
        super().__init__(coordinator)
        self._field = field
        identity = coordinator.data.identity
        self._attr_translation_key = field
        self._attr_unique_id = f"{identity.miner_id}:{field}"
        if field == "stratum_connected":
            self._attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
        self._attr_device_info = {
            "identifiers": {(DOMAIN, identity.miner_id)},
            "manufacturer": identity.manufacturer,
            "model": identity.model,
            "sw_version": identity.firmware_version,
        }

    @property
    def is_on(self) -> bool | None:
        return getattr(self.coordinator.data, self._field)


class OceanPoolAvailability(CoordinatorEntity, BinarySensorEntity):
    """Expose pool-data availability without inventing worker state."""

    _attr_has_entity_name = True
    _attr_translation_key = "ocean_pool_available"
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    def __init__(self, runtime: OceanRuntimeData) -> None:
        """Initialize one source-scoped availability entity."""
        super().__init__(runtime.info)
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:ocean_pool_available"
        )
        self._attr_device_info = {
            "identifiers": {(DOMAIN, runtime.provider_instance_id)},
            "manufacturer": "OCEAN",
            "model": "Public mining pool data",
        }

    @property
    def is_on(self) -> bool | None:
        """Return true only after a successful pool-info update."""
        if not self.available:
            return None
        return self.coordinator.data is not None


class OceanApiAvailability(CoordinatorEntity, BinarySensorEntity):
    """Expose OCEAN account API availability separately from worker activity."""

    _attr_has_entity_name = True
    _attr_translation_key = "ocean_api_available"
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    def __init__(self, runtime: OceanRuntimeData) -> None:
        super().__init__(runtime.account)
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:ocean_api_available"
        )
        self._attr_device_info = {
            "identifiers": {(DOMAIN, runtime.provider_instance_id)},
            "manufacturer": "OCEAN",
            "model": "Mining account",
        }

    @property
    def is_on(self) -> bool | None:
        if not self.available:
            return None
        return self.coordinator.data is not None


def _provider_type(data: dict[str, object]) -> str:
    """Read legacy and current provider discriminators."""
    return str(data.get("provider_type", data.get("entry_type", "miner")))

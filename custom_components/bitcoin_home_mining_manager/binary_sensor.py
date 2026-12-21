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

from . import RuntimeData
from .coordinator import MinerDataUpdateCoordinator
from .const import DOMAIN
from .models import MinerConnectionState

AVAILABILITY = BinarySensorEntityDescription(
    key="miner_online",
    translation_key="miner_online",
    device_class=BinarySensorDeviceClass.CONNECTIVITY,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[RuntimeData],
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Add miner connectivity status."""
    async_add_entities([MinerConnectivity(entry.runtime_data.coordinator)])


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
        """Require a successful poll and a known connection state."""
        return (
            super().available
            and self.coordinator.data.connection_state
            is not MinerConnectionState.UNKNOWN
        )

    @property
    def is_on(self) -> bool | None:
        """Return the normalized connectivity state."""
        state = self.coordinator.data.connection_state
        if state is MinerConnectionState.UNKNOWN:
            return None
        return state is MinerConnectionState.ONLINE

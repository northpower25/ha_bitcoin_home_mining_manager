"""Sensor entities for normalized miner telemetry."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from decimal import Decimal
from typing import Any

from homeassistant.components.sensor import (
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import RuntimeData
from .models import DataQuality, MinerSnapshot


@dataclass(frozen=True, slots=True, kw_only=True)
class MinerSensorDescription(SensorEntityDescription):
    """Describes a normalized miner sensor."""

    value_fn: Callable[[MinerSnapshot], Decimal | int | None]
    supported_fn: Callable[[MinerSnapshot], bool]


DESCRIPTIONS = (
    MinerSensorDescription(
        key="hashrate",
        translation_key="hashrate",
        native_unit_of_measurement="H/s",
        suggested_display_precision=2,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "hashrate"),
        supported_fn=lambda data: data.hashrate is not None,
    ),
    MinerSensorDescription(
        key="power",
        translation_key="power",
        native_unit_of_measurement="W",
        device_class="power",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "power"),
        supported_fn=lambda data: data.power is not None,
    ),
    MinerSensorDescription(
        key="chip_temperature",
        translation_key="chip_temperature",
        native_unit_of_measurement="°C",
        device_class="temperature",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "chip_temperature"),
        supported_fn=lambda data: data.chip_temperature is not None,
    ),
    MinerSensorDescription(
        key="vr_temperature",
        translation_key="vr_temperature",
        native_unit_of_measurement="°C",
        device_class="temperature",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "vr_temperature"),
        supported_fn=lambda data: data.vr_temperature is not None,
    ),
    MinerSensorDescription(
        key="fan_speed",
        translation_key="fan_speed",
        native_unit_of_measurement="RPM",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "fan_speed"),
        supported_fn=lambda data: data.fan_speed is not None,
    ),
    MinerSensorDescription(
        key="accepted_shares",
        translation_key="accepted_shares",
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement="shares",
        value_fn=lambda data: data.accepted_shares,
        supported_fn=lambda data: data.accepted_shares is not None,
    ),
    MinerSensorDescription(
        key="rejected_shares",
        translation_key="rejected_shares",
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement="shares",
        value_fn=lambda data: data.rejected_shares,
        supported_fn=lambda data: data.rejected_shares is not None,
    ),
    MinerSensorDescription(
        key="uptime",
        translation_key="uptime",
        native_unit_of_measurement="s",
        device_class="duration",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: data.uptime_seconds,
        supported_fn=lambda data: data.uptime_seconds is not None,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[RuntimeData],
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Add only optional entities supported by the first snapshot."""
    snapshot = entry.runtime_data.coordinator.data
    async_add_entities(
        MinerSensor(entry.runtime_data.coordinator, description)
        for description in DESCRIPTIONS
        if description.supported_fn(snapshot)
    )


class MinerSensor(CoordinatorEntity, SensorEntity):
    """A coordinator-backed normalized miner sensor."""

    entity_description: MinerSensorDescription
    _attr_has_entity_name = True

    def __init__(self, coordinator: Any, description: MinerSensorDescription) -> None:
        """Initialize with a stable identifier."""
        super().__init__(coordinator)
        self.entity_description = description
        miner_id = coordinator.data.identity.miner_id
        self._attr_unique_id = f"{miner_id}:{description.key}"
        self._attr_device_info = {
            "identifiers": {(__package__.split(".")[-1], miner_id)},
            "manufacturer": coordinator.data.identity.manufacturer,
            "model": coordinator.data.identity.model,
            "sw_version": coordinator.data.identity.firmware_version,
        }

    @property
    def native_value(self) -> Decimal | int | None:
        """Return the current normalized value."""
        return self.entity_description.value_fn(self.coordinator.data)

    @property
    def available(self) -> bool:
        """Hide unavailable and invalid values while retaining the entity."""
        if not super().available:
            return False
        snapshot = self.coordinator.data
        measurement = getattr(snapshot, self.entity_description.key, None)
        if measurement is not None and not isinstance(measurement, int):
            return measurement.value is not None and measurement.quality not in {
                DataQuality.INVALID,
                DataQuality.UNAVAILABLE,
            }
        return self.native_value is not None


def _measurement_value(snapshot: MinerSnapshot, field: str) -> Decimal | None:
    """Extract a normalized measurement value."""
    measurement = getattr(snapshot, field)
    return None if measurement is None else measurement.value

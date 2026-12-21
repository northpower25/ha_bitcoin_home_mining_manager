"""Sensor entities for normalized miner telemetry."""

from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass
from decimal import Decimal
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import MempoolRuntimeData, OceanRuntimeData, RuntimeData
from .const import (
    CONF_MEMPOOL_ENABLE_NETWORK,
    CONF_PROVIDER_TYPE,
    DOMAIN,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_OCEAN,
    LEGACY_CONF_ENTRY_TYPE,
)
from .models import DataQuality, MinerSnapshot

_LOGGER = logging.getLogger(__name__)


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
    entry: ConfigEntry[RuntimeData | MempoolRuntimeData | OceanRuntimeData],
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Add only optional entities supported by the first snapshot."""
    if _provider_type(entry.data) == ENTRY_TYPE_OCEAN:
        runtime = entry.runtime_data
        assert isinstance(runtime, OceanRuntimeData)
        async_add_entities(
            OceanPoolSensor(runtime, key, translation_key, unit)
            for key, translation_key, unit in (
                ("hashrate", "ocean_hashrate", "H/s"),
                ("network_share", "ocean_network_share", "%"),
                ("block_count_24h", "ocean_blocks_24h", "blocks"),
                ("block_count_7d", "ocean_blocks_7d", "blocks"),
                ("recent_block_count", "ocean_recent_blocks", "blocks"),
            )
        )
        return
    if _provider_type(entry.data) == ENTRY_TYPE_MEMPOOL:
        runtime = entry.runtime_data
        assert isinstance(runtime, MempoolRuntimeData)
        entity_registry = er.async_get(hass)
        selected_unique_ids = {
            f"{DOMAIN}:{runtime.provider_instance_id}:btc_price_{currency.lower()}"
            for currency in runtime.prices.currencies
        }
        network_metrics = entry.options.get(CONF_MEMPOOL_ENABLE_NETWORK, True)
        metric_definitions = (
            ("block_height", "block_height", "blocks", None),
            ("network_hashrate", "network_hashrate", "H/s", None),
            ("network_difficulty", "network_difficulty", None, None),
        )
        difficulty_definitions = (
            ("difficulty_adjustment", "difficulty_adjustment", "%", None),
            (
                "retarget_remaining_blocks",
                "retarget_remaining_blocks",
                "blocks",
                None,
            ),
            ("retarget_progress", "retarget_progress", "%", None),
            (
                "estimated_retarget",
                "estimated_retarget",
                None,
                SensorDeviceClass.TIMESTAMP,
            ),
        )
        if network_metrics:
            selected_unique_ids.update(
                f"{DOMAIN}:{runtime.provider_instance_id}:{key}"
                for key, _translation_key, _unit, _device_class in (
                    metric_definitions + difficulty_definitions
                )
            )
        provider_unique_id_prefix = f"{DOMAIN}:{runtime.provider_instance_id}:"
        for entity in er.async_entries_for_config_entry(
            entity_registry, entry.entry_id
        ):
            if (
                entity.unique_id.startswith(provider_unique_id_prefix)
                and entity.unique_id not in selected_unique_ids
            ):
                entity_registry.async_remove(entity.entity_id)
        entities: list[SensorEntity] = [
            MempoolPriceSensor(runtime, currency)
            for currency in runtime.prices.currencies
        ]
        if network_metrics:
            entities.extend(
                MempoolMetricSensor(
                    runtime.network,
                    runtime.provider_instance_id,
                    key,
                    translation_key,
                    unit,
                    device_class=device_class,
                )
                for key, translation_key, unit, device_class in metric_definitions
            )
            entities.extend(
                MempoolMetricSensor(
                    runtime.difficulty,
                    runtime.provider_instance_id,
                    key,
                    translation_key,
                    unit,
                    device_class=device_class,
                )
                for key, translation_key, unit, device_class in (difficulty_definitions)
            )
        async_add_entities(entities)
        _LOGGER.debug("Registered %d Mempool sensor entities", len(entities))
        return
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


class MempoolPriceSensor(CoordinatorEntity, SensorEntity):
    """A configured BTC fiat price."""

    _attr_has_entity_name = True
    _attr_device_class = SensorDeviceClass.MONETARY
    _attr_suggested_display_precision = 2

    def __init__(self, runtime: MempoolRuntimeData, currency: str) -> None:
        """Initialize one stable currency entity."""
        super().__init__(runtime.prices)
        self._currency = currency
        self._attr_translation_key = f"btc_price_{currency.lower()}"
        self._attr_native_unit_of_measurement = currency
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:btc_price_{currency.lower()}"
        )
        self._attr_device_info = _provider_device_info(runtime)

    @property
    def native_value(self) -> Decimal | None:
        """Return the selected BTC price."""
        return self.coordinator.data.price(self._currency)


class MempoolMetricSensor(CoordinatorEntity, SensorEntity):
    """A normalized Mempool network or retarget metric."""

    _attr_has_entity_name = True
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(
        self,
        coordinator: Any,
        provider_id: str,
        key: str,
        translation_key: str,
        unit: str | None,
        *,
        device_class: SensorDeviceClass | None,
    ) -> None:
        """Initialize one stable provider metric."""
        super().__init__(coordinator)
        self._key = key
        self._attr_translation_key = translation_key
        self._attr_native_unit_of_measurement = unit
        self._attr_device_class = device_class
        if device_class is SensorDeviceClass.TIMESTAMP:
            self._attr_state_class = None
        self._attr_unique_id = f"{DOMAIN}:{provider_id}:{key}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, provider_id)},
            "manufacturer": "Mempool",
            "model": "Bitcoin network data provider",
        }

    @property
    def native_value(self) -> Any:
        """Return one normalized model field."""
        field = {
            "network_hashrate": "hashrate",
            "network_difficulty": "difficulty",
            "retarget_remaining_blocks": "remaining_blocks",
            "retarget_progress": "progress",
        }.get(self._key, self._key)
        return getattr(self.coordinator.data, field)


class OceanPoolSensor(CoordinatorEntity, SensorEntity):
    """One documented OCEAN pool-level metric."""

    _attr_has_entity_name = True
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(
        self,
        runtime: OceanRuntimeData,
        key: str,
        translation_key: str,
        unit: str,
    ) -> None:
        """Initialize a stable OCEAN metric."""
        super().__init__(runtime.pool)
        self._key = key
        self._attr_translation_key = translation_key
        self._attr_native_unit_of_measurement = unit
        self._attr_unique_id = f"{DOMAIN}:{runtime.provider_instance_id}:{key}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, runtime.provider_instance_id)},
            "manufacturer": "OCEAN",
            "model": "Public mining pool data",
        }

    @property
    def native_value(self) -> Decimal | int | None:
        """Return one normalized pool metric."""
        pool_data = self.coordinator.data
        if self._key == "hashrate":
            measurement = pool_data.pool.hashrate_hs
            return measurement.value if measurement is not None else None
        if self._key == "network_share":
            measurement = pool_data.pool.network_share_percent
            return measurement.value if measurement is not None else None
        if self._key == "recent_block_count":
            return len(pool_data.recent_blocks)
        return getattr(pool_data.pool, self._key)

    @property
    def available(self) -> bool:
        """Keep missing and invalid pool measurements unavailable."""
        if not super().available:
            return False
        if self._key == "hashrate":
            measurement = self.coordinator.data.pool.hashrate_hs
            if measurement is None:
                return False
            return measurement.value is not None and measurement.quality in {
                DataQuality.VALID,
                DataQuality.ESTIMATED,
            }
        if self._key == "network_share":
            measurement = self.coordinator.data.pool.network_share_percent
            if measurement is None:
                return False
            return measurement.value is not None and measurement.quality in {
                DataQuality.VALID,
                DataQuality.ESTIMATED,
            }
        return self.native_value is not None


def _provider_device_info(runtime: MempoolRuntimeData) -> dict[str, Any]:
    """Build provider device metadata without exporting its URL."""
    return {
        "identifiers": {(DOMAIN, runtime.provider_instance_id)},
        "manufacturer": "Mempool",
        "model": "Bitcoin network data provider",
    }


def _provider_type(data: dict[str, Any]) -> str:
    """Read the provider type while retaining legacy entry compatibility."""
    return data.get(
        CONF_PROVIDER_TYPE,
        data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
    )

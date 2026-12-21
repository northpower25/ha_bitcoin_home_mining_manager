"""Sensor entities for normalized miner telemetry."""

from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from hashlib import sha256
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
    ENTRY_TYPE_POOL_ACCOUNT,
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
    if _is_pool_account_type(_provider_type(entry.data)):
        runtime = entry.runtime_data
        assert isinstance(runtime, OceanRuntimeData)
        async_add_entities(
            OceanPoolSensor(runtime, key, translation_key, unit, device_class)
            for key, translation_key, unit, device_class in (
                ("ocean_pool_hashrate", "ocean_pool_hashrate", "EH/s", None),
                ("ocean_network_share", "ocean_network_share", "%", None),
                ("ocean_blocks_24h", "ocean_blocks_24h", "blocks", None),
                ("ocean_blocks_7d", "ocean_blocks_7d", "blocks", None),
                (
                    "ocean_last_block_height",
                    "ocean_last_block_height",
                    "blocks",
                    None,
                ),
                (
                    "ocean_last_block_time",
                    "ocean_last_block_time",
                    None,
                    SensorDeviceClass.TIMESTAMP,
                ),
            )
        )
        if runtime.account is not None and runtime.account.data is not None:
            account = runtime.account.data.account
            windows = sorted(
                {
                    measurement.window_seconds
                    for measurement in account.hashrates
                    if measurement.window_seconds is not None
                }
            )
            async_add_entities(
                OceanAccountHashrateSensor(runtime, window) for window in windows
            )
            async_add_entities(
                [
                    OceanAccountWorkerCountSensor(runtime),
                    OceanAccountUpdatedSensor(runtime),
                    OceanAccountQualitySensor(runtime),
                ]
            )
            known_worker_windows: set[tuple[str, int]] = set()
            known_workers: set[str] = set()

            def add_worker_entities() -> None:
                data = runtime.account.data
                if data is None:
                    return
                entities = []
                for worker in data.workers:
                    if worker.worker_id not in known_workers:
                        known_workers.add(worker.worker_id)
                        entities.append(
                            OceanWorkerActivitySensor(runtime, worker.worker_id)
                        )
                    for measurement in worker.hashrates:
                        if measurement.window_seconds is None:
                            continue
                        identity = (worker.worker_id, measurement.window_seconds)
                        if identity in known_worker_windows:
                            continue
                        known_worker_windows.add(identity)
                        entities.append(
                            OceanWorkerHashrateSensor(
                                runtime,
                                worker.worker_id,
                                measurement.window_seconds,
                            )
                        )
                if entities:
                    async_add_entities(entities)

            add_worker_entities()
            entry.async_on_unload(
                runtime.account.async_add_listener(add_worker_entities)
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
        if not super().available and not self.coordinator.has_recent_data:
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
        unit: str | None,
        device_class: SensorDeviceClass | None = None,
    ) -> None:
        """Initialize a stable OCEAN metric."""
        coordinator = (
            runtime.blocks
            if key in {"ocean_last_block_height", "ocean_last_block_time"}
            else runtime.info
        )
        super().__init__(coordinator)
        self._key = key
        self._attr_translation_key = translation_key
        self._attr_native_unit_of_measurement = unit
        self._attr_device_class = device_class
        if device_class is SensorDeviceClass.TIMESTAMP:
            self._attr_state_class = None
        self._attr_unique_id = f"{DOMAIN}:{runtime.provider_instance_id}:{key}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, runtime.provider_instance_id)},
            "manufacturer": "OCEAN",
            "model": "Public mining pool data",
        }

    @property
    def native_value(self) -> Decimal | int | datetime | None:
        """Return one normalized pool metric."""
        if self._key in {"ocean_last_block_height", "ocean_last_block_time"}:
            blocks = self.coordinator.data
            if not blocks:
                return None
            latest = blocks[0]
            return (
                latest.height
                if self._key == "ocean_last_block_height"
                else latest.mined_at
            )
        pool = self.coordinator.data
        if self._key == "ocean_pool_hashrate":
            measurement = pool.hashrate_hs
            if measurement is None or measurement.value is None:
                return None
            return measurement.value / Decimal("1000000000000000000")
        if self._key == "ocean_network_share":
            measurement = pool.network_share_percent
            return measurement.value if measurement is not None else None
        return getattr(
            pool,
            {
                "ocean_blocks_24h": "blocks_24h",
                "ocean_blocks_7d": "blocks_7d",
            }.get(self._key, self._key),
        )

    @property
    def available(self) -> bool:
        """Keep missing and invalid pool measurements unavailable."""
        if not super().available:
            return False
        if self._key == "ocean_pool_hashrate":
            measurement = self.coordinator.data.hashrate_hs
            if measurement is None:
                return False
            return measurement.value is not None and measurement.quality in {
                DataQuality.VALID,
                DataQuality.ESTIMATED,
            }
        if self._key == "ocean_network_share":
            measurement = self.coordinator.data.network_share_percent
            if measurement is None:
                return False
            return measurement.value is not None and measurement.quality in {
                DataQuality.VALID,
                DataQuality.ESTIMATED,
            }
        return self.native_value is not None


class OceanAccountHashrateSensor(CoordinatorEntity, SensorEntity):
    """One explicitly confirmed account hashrate window."""

    _attr_has_entity_name = True
    _attr_native_unit_of_measurement = "H/s"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, runtime: OceanRuntimeData, window_seconds: int) -> None:
        super().__init__(runtime.account)
        self._window_seconds = window_seconds
        self._attr_translation_key = f"ocean_account_hashrate_{window_seconds}s"
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:"
            f"account_hashrate_{window_seconds}s"
        )
        self._attr_device_info = _ocean_account_device_info(runtime)

    @property
    def native_value(self) -> Decimal | None:
        measurement = self.coordinator.data.account.hashrate_for(self._window_seconds)
        return measurement.value if measurement is not None else None

    @property
    def available(self) -> bool:
        if not super().available:
            return False
        measurement = self.coordinator.data.account.hashrate_for(self._window_seconds)
        return measurement is not None and measurement.value is not None


class OceanAccountWorkerCountSensor(CoordinatorEntity, SensorEntity):
    """The API-provided active worker count, not an inferred count."""

    _attr_has_entity_name = True
    _attr_translation_key = "ocean_active_worker_count"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, runtime: OceanRuntimeData) -> None:
        super().__init__(runtime.account)
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:active_worker_count"
        )
        self._attr_device_info = _ocean_account_device_info(runtime)

    @property
    def native_value(self) -> int | None:
        return self.coordinator.data.account.active_worker_count

    @property
    def available(self) -> bool:
        return (
            super().available
            and self.coordinator.data.account.active_worker_count is not None
        )


class OceanAccountUpdatedSensor(CoordinatorEntity, SensorEntity):
    """Expose the last successful account/worker refresh."""

    _attr_has_entity_name = True
    _attr_translation_key = "ocean_account_last_update"
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, runtime: OceanRuntimeData) -> None:
        super().__init__(runtime.account)
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:last_successful_update"
        )
        self._attr_device_info = _ocean_account_device_info(runtime)

    @property
    def native_value(self) -> datetime:
        return self.coordinator.data.updated_at


class OceanAccountQualitySensor(CoordinatorEntity, SensorEntity):
    """Expose whether the released account/worker data is usable."""

    _attr_has_entity_name = True
    _attr_translation_key = "ocean_account_data_quality"

    def __init__(self, runtime: OceanRuntimeData) -> None:
        super().__init__(runtime.account)
        self._attr_unique_id = f"{DOMAIN}:{runtime.provider_instance_id}:data_quality"
        self._attr_device_info = _ocean_account_device_info(runtime)

    @property
    def native_value(self) -> str:
        data = self.coordinator.data
        if any(
            measurement.quality in {DataQuality.INVALID, DataQuality.UNAVAILABLE}
            for measurement in data.account.hashrates
        ):
            return "unavailable"
        return "valid"


class OceanWorkerHashrateSensor(CoordinatorEntity, SensorEntity):
    """One confirmed hashrate window for an exact opaque worker identity."""

    _attr_has_entity_name = True
    _attr_native_unit_of_measurement = "H/s"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(
        self, runtime: OceanRuntimeData, worker_id: str, window_seconds: int
    ) -> None:
        super().__init__(runtime.account)
        self._worker_id = worker_id
        self._window_seconds = window_seconds
        worker_digest = sha256(worker_id.encode()).hexdigest()[:24]
        self._attr_translation_key = f"ocean_worker_hashrate_{window_seconds}s"
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:worker:{worker_digest}:"
            f"hashrate_{window_seconds}s"
        )
        self._attr_device_info = {
            "identifiers": {
                (DOMAIN, f"{runtime.provider_instance_id}:worker:{worker_digest}")
            },
            "manufacturer": "OCEAN",
            "model": "Mining worker",
            "via_device": (DOMAIN, runtime.provider_instance_id),
        }

    @property
    def native_value(self) -> Decimal | None:
        for worker in self.coordinator.data.workers:
            if worker.worker_id != self._worker_id:
                continue
            measurement = worker.hashrate_for(self._window_seconds)
            return measurement.value if measurement is not None else None
        return None

    @property
    def available(self) -> bool:
        return super().available and self.native_value is not None


class OceanWorkerActivitySensor(CoordinatorEntity, SensorEntity):
    """Retain a logical worker and expose inactivity after successful removal."""

    _attr_has_entity_name = True
    _attr_translation_key = "ocean_worker_activity"

    def __init__(self, runtime: OceanRuntimeData, worker_id: str) -> None:
        super().__init__(runtime.account)
        self._worker_id = worker_id
        worker_digest = sha256(worker_id.encode()).hexdigest()[:24]
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:worker:{worker_digest}:activity"
        )
        self._attr_device_info = {
            "identifiers": {
                (DOMAIN, f"{runtime.provider_instance_id}:worker:{worker_digest}")
            },
            "manufacturer": "OCEAN",
            "model": "Mining worker",
            "via_device": (DOMAIN, runtime.provider_instance_id),
        }

    @property
    def native_value(self) -> str:
        for worker in self.coordinator.data.workers:
            if worker.worker_id == self._worker_id:
                return worker.activity.value
        return "inactive"


def _ocean_account_device_info(runtime: OceanRuntimeData) -> dict[str, Any]:
    """Build account device metadata without the wallet identifier."""
    return {
        "identifiers": {(DOMAIN, runtime.provider_instance_id)},
        "manufacturer": "OCEAN",
        "model": "Mining account",
    }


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


def _is_pool_account_type(provider_type: str) -> bool:
    """Recognize persisted pool accounts and legacy OCEAN entries."""
    return provider_type in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN)

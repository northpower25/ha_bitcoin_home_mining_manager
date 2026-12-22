"""Sensor entities for normalized miner telemetry."""

from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime, time, timedelta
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
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import EnergyRuntimeData, MempoolRuntimeData, OceanRuntimeData, RuntimeData
from .const import (
    CONF_MEMPOOL_ENABLE_NETWORK,
    CONF_PROVIDER_TYPE,
    DOMAIN,
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_OCEAN,
    ENTRY_TYPE_POOL_ACCOUNT,
    LEGACY_CONF_ENTRY_TYPE,
)
from .models import (
    AssignmentScope,
    DataQuality,
    Measurement,
    MinerSnapshot,
    PowerMeasurement,
)
from .services.energy_accounting import account_power_energy
from .services.tariff_resolution import resolve_effective_tariff
from .services.worker_matching import (
    HomeAssistantWorkerMappingStore,
    parse_ocean_pool_username,
)

_LOGGER = logging.getLogger(__name__)

MINER_DIAGNOSTIC_NAMES = {
    "primary_pool": "Primary mining pool",
    "stratum_port": "Stratum port",
    "pool_username": "Pool username",
    "pool_account": "Detected pool account",
    "pool_worker": "Detected worker",
    "assignment_status": "Worker assignment status",
    "assignment_validated_at": "Last assignment confirmation",
}


@dataclass(frozen=True, slots=True, kw_only=True)
class MinerSensorDescription(SensorEntityDescription):
    """Describes a normalized miner sensor."""

    value_fn: Callable[[MinerSnapshot], Decimal | int | str | None]
    supported_fn: Callable[[MinerSnapshot], bool]


DESCRIPTIONS = (
    MinerSensorDescription(
        key="hashrate",
        translation_key="hashrate",
        native_unit_of_measurement="GH/s",
        suggested_display_precision=2,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _scaled_measurement_value(
            data, "hashrate", Decimal(1_000_000_000)
        ),
        supported_fn=lambda data: data.hashrate is not None,
    ),
    MinerSensorDescription(
        key="hashrate_1m",
        translation_key="hashrate_1m",
        native_unit_of_measurement="GH/s",
        suggested_display_precision=2,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _scaled_measurement_value(
            data, "hashrate_1m", Decimal(1_000_000_000)
        ),
        supported_fn=lambda data: data.hashrate_1m is not None,
    ),
    MinerSensorDescription(
        key="hashrate_10m",
        translation_key="hashrate_10m",
        native_unit_of_measurement="GH/s",
        suggested_display_precision=2,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _scaled_measurement_value(
            data, "hashrate_10m", Decimal(1_000_000_000)
        ),
        supported_fn=lambda data: data.hashrate_10m is not None,
    ),
    MinerSensorDescription(
        key="hashrate_1h",
        translation_key="hashrate_1h",
        native_unit_of_measurement="GH/s",
        suggested_display_precision=2,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _scaled_measurement_value(
            data, "hashrate_1h", Decimal(1_000_000_000)
        ),
        supported_fn=lambda data: data.hashrate_1h is not None,
    ),
    MinerSensorDescription(
        key="hashrate_1d",
        translation_key="hashrate_1d",
        native_unit_of_measurement="GH/s",
        suggested_display_precision=2,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _scaled_measurement_value(
            data, "hashrate_1d", Decimal(1_000_000_000)
        ),
        supported_fn=lambda data: data.hashrate_1d is not None,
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
        key="fan_speed_percent",
        translation_key="fan_speed_percent",
        native_unit_of_measurement="%",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "fan_speed_percent"),
        supported_fn=lambda data: data.fan_speed_percent is not None,
    ),
    MinerSensorDescription(
        key="fan_rpm",
        translation_key="fan_rpm",
        native_unit_of_measurement="RPM",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "fan_rpm"),
        supported_fn=lambda data: data.fan_rpm is not None,
    ),
    MinerSensorDescription(
        key="fan_speed_2_percent",
        translation_key="fan_speed_2_percent",
        native_unit_of_measurement="%",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "fan_speed_2_percent"),
        supported_fn=lambda data: data.fan_speed_2_percent is not None,
    ),
    MinerSensorDescription(
        key="fan_rpm_2",
        translation_key="fan_rpm_2",
        native_unit_of_measurement="RPM",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "fan_rpm_2"),
        supported_fn=lambda data: data.fan_rpm_2 is not None,
    ),
    MinerSensorDescription(
        key="frequency",
        translation_key="frequency",
        native_unit_of_measurement="MHz",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "frequency"),
        supported_fn=lambda data: data.frequency is not None,
    ),
    MinerSensorDescription(
        key="voltage",
        translation_key="voltage",
        native_unit_of_measurement="V",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=2,
        value_fn=lambda data: _measurement_value(data, "voltage"),
        supported_fn=lambda data: data.voltage is not None,
    ),
    MinerSensorDescription(
        key="current",
        translation_key="current",
        native_unit_of_measurement="A",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=2,
        value_fn=lambda data: _measurement_value(data, "current"),
        supported_fn=lambda data: data.current is not None,
    ),
    MinerSensorDescription(
        key="core_voltage",
        translation_key="core_voltage",
        native_unit_of_measurement="mV",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: _measurement_value(data, "core_voltage"),
        supported_fn=lambda data: data.core_voltage is not None,
    ),
    MinerSensorDescription(
        key="core_voltage_actual",
        translation_key="core_voltage_actual",
        native_unit_of_measurement="mV",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda data: _measurement_value(data, "core_voltage_actual"),
        supported_fn=lambda data: data.core_voltage_actual is not None,
    ),
    MinerSensorDescription(
        key="best_difficulty",
        translation_key="best_difficulty",
        state_class=SensorStateClass.TOTAL,
        value_fn=lambda data: data.best_difficulty,
        supported_fn=lambda data: data.best_difficulty is not None,
    ),
    MinerSensorDescription(
        key="best_session_difficulty",
        translation_key="best_session_difficulty",
        state_class=SensorStateClass.TOTAL,
        value_fn=lambda data: data.best_session_difficulty,
        supported_fn=lambda data: data.best_session_difficulty is not None,
    ),
    MinerSensorDescription(
        key="found_blocks",
        translation_key="found_blocks",
        state_class=SensorStateClass.TOTAL_INCREASING,
        value_fn=lambda data: data.found_blocks,
        supported_fn=lambda data: data.found_blocks is not None,
    ),
    MinerSensorDescription(
        key="total_found_blocks",
        translation_key="total_found_blocks",
        state_class=SensorStateClass.TOTAL,
        value_fn=lambda data: data.total_found_blocks,
        supported_fn=lambda data: data.total_found_blocks is not None,
    ),
    MinerSensorDescription(
        key="hostname",
        translation_key="hostname",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda data: data.hostname,
        supported_fn=lambda data: data.hostname is not None,
    ),
    MinerSensorDescription(
        key="wifi_rssi",
        translation_key="wifi_rssi",
        native_unit_of_measurement="dBm",
        device_class=SensorDeviceClass.SIGNAL_STRENGTH,
        state_class=SensorStateClass.MEASUREMENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda data: _measurement_value(data, "wifi_rssi"),
        supported_fn=lambda data: data.wifi_rssi is not None,
    ),
    MinerSensorDescription(
        key="device_model",
        translation_key="device_model",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda data: data.identity.model,
        supported_fn=lambda data: bool(data.identity.model),
    ),
    MinerSensorDescription(
        key="firmware_version",
        translation_key="firmware_version",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda data: data.identity.firmware_version,
        supported_fn=lambda data: data.identity.firmware_version is not None,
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
        device_class=SensorDeviceClass.DURATION,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda data: data.uptime_seconds,
        supported_fn=lambda data: data.uptime_seconds is not None,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[
        RuntimeData | MempoolRuntimeData | OceanRuntimeData | EnergyRuntimeData
    ],
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Add only optional entities supported by the first snapshot."""
    if _provider_type(entry.data) == ENTRY_TYPE_ENERGY:
        runtime = entry.runtime_data
        assert isinstance(runtime, EnergyRuntimeData)
        entities: list[SensorEntity] = [
            EnergyTariffSensor(runtime, key)
            for key in (
                "electricity_price_current",
                "electricity_price_next",
                "electricity_price_next_change",
                "effective_miner_tariff",
                "miner_power",
                "miner_energy_total",
                "miner_energy_today",
                "miner_energy_cost_today",
                "miner_energy_cost_month",
                "site_energy_total",
                "site_energy_cost_today",
                "fleet_power_total",
                "fleet_energy_total",
                "fleet_energy_cost_today",
                "fleet_energy_cost_month",
                "energy_data_quality",
            )
        ]
        async_add_entities(entities)
        return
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
                        entities.extend(
                            (
                                OceanWorkerAssignmentSensor(
                                    runtime, worker.worker_id, "miner"
                                ),
                                OceanWorkerAssignmentSensor(
                                    runtime, worker.worker_id, "status"
                                ),
                                OceanWorkerAssignmentSensor(
                                    runtime, worker.worker_id, "validated_at"
                                ),
                            )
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
            ("network_hashrate", "network_hashrate", "EH/s", None),
            ("network_difficulty", "network_difficulty", None, None),
            ("fastest_fee", "fastest_fee", "sat/vB", None),
            ("half_hour_fee", "half_hour_fee", "sat/vB", None),
            ("hour_fee", "hour_fee", "sat/vB", None),
            ("economy_fee", "economy_fee", "sat/vB", None),
            ("minimum_fee", "minimum_fee", "sat/vB", None),
            ("mempool_size", "mempool_size", "vB", None),
            ("mempool_tx_count", "mempool_tx_count", "transactions", None),
            ("avg_block_fees", "avg_block_fees", "BTC", None),
            ("avg_tx_fee", "avg_tx_fee", "sats", None),
            (
                "total_miners_reward",
                "total_miners_reward",
                "BTC",
                None,
            ),
            ("latest_block_miner", "latest_block_miner", None, None),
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
    entities: list[SensorEntity] = [
        MinerSensor(entry.runtime_data.coordinator, description)
        for description in DESCRIPTIONS
        if description.supported_fn(snapshot)
    ]
    if snapshot.pool_configurations:
        mapping_store = hass.data[DOMAIN].mappings
        diagnostics = [
            MinerPoolDiagnosticSensor(
                entry.runtime_data.coordinator, mapping_store, key
            )
            for key in (
                "primary_pool",
                "stratum_port",
                "pool_username",
                "pool_account",
                "pool_worker",
                "assignment_status",
                "assignment_validated_at",
            )
        ]
        entities.extend(diagnostics)
        for entity in diagnostics:
            entry.async_on_unload(
                mapping_store.async_add_listener(entity.async_write_ha_state)
            )
    async_add_entities(entities)


class EnergyTariffSensor(CoordinatorEntity, SensorEntity):
    """One conservative tariff or energy-contract sensor."""

    _attr_has_entity_name = True

    def __init__(self, runtime: EnergyRuntimeData, key: str) -> None:
        """Initialize a stable provider-scoped entity."""
        super().__init__(runtime.coordinator)
        self._runtime = runtime
        self._key = key
        self._attr_translation_key = key
        self._attr_unique_id = f"{DOMAIN}:{runtime.provider_instance_id}:{key}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, runtime.provider_instance_id)},
            "manufacturer": "Home Assistant",
            "model": "Read-only energy tariff profile",
        }
        if key == "miner_power":
            self._attr_native_unit_of_measurement = "W"
            self._attr_device_class = SensorDeviceClass.POWER
            self._attr_state_class = SensorStateClass.MEASUREMENT
        elif key in {
            "miner_energy_total",
            "miner_energy_today",
            "site_energy_total",
            "fleet_energy_total",
        }:
            self._attr_native_unit_of_measurement = "kWh"
            self._attr_device_class = SensorDeviceClass.ENERGY
            self._attr_state_class = (
                SensorStateClass.TOTAL_INCREASING
                if key.endswith("total")
                else SensorStateClass.TOTAL
            )
        elif "cost" in key:
            self._attr_native_unit_of_measurement = runtime.profile.currency
            self._attr_device_class = SensorDeviceClass.MONETARY
            self._attr_state_class = SensorStateClass.TOTAL
        elif key == "fleet_power_total":
            self._attr_native_unit_of_measurement = "W"
            self._attr_device_class = SensorDeviceClass.POWER
            self._attr_state_class = SensorStateClass.MEASUREMENT
        elif key.startswith("electricity_price"):
            self._attr_native_unit_of_measurement = f"{runtime.profile.currency}/kWh"
            self._attr_device_class = (
                SensorDeviceClass.TIMESTAMP
                if key.endswith("change")
                else SensorDeviceClass.MONETARY
            )
            if key.endswith("change"):
                self._attr_native_unit_of_measurement = None
                self._attr_state_class = None

    @property
    def native_value(self) -> Decimal | str | datetime | None:
        """Expose available tariff values; measurements remain unavailable."""
        snapshot = self.coordinator.data
        if snapshot is None:
            return None
        self._record_all_power()
        now = datetime.now(UTC)
        intervals = tuple(snapshot.intervals)
        current = next(
            (item for item in intervals if item.start <= now < item.end), None
        )
        if self._key == "electricity_price_current":
            return current.price_per_kwh if current is not None else None
        if self._key == "electricity_price_next":
            future = sorted(
                (item for item in intervals if item.start > now),
                key=lambda item: item.start,
            )
            return future[0].price_per_kwh if future else None
        if self._key == "electricity_price_next_change":
            future = sorted(
                (item for item in intervals if item.start > now),
                key=lambda item: item.start,
            )
            return future[0].start if future else None
        if self._key == "effective_miner_tariff":
            return self._runtime.profile.name if self._selected_miner_ids() else None
        if self._key == "energy_data_quality":
            return snapshot.quality.value
        accounting = self._accounting()
        if self._key in {"miner_power", "fleet_power_total"}:
            return self._current_power()
        if self._key in {
            "miner_energy_total",
            "miner_energy_today",
            "site_energy_total",
            "fleet_energy_total",
        }:
            return accounting["energy"]
        if self._key in {
            "miner_energy_cost_today",
            "miner_energy_cost_month",
            "site_energy_cost_today",
            "fleet_energy_cost_today",
            "fleet_energy_cost_month",
        }:
            return accounting["cost"]
        return None

    def _record_all_power(self) -> None:
        """Record currently loaded miner samples, including entries loaded later."""
        for runtime in self._runtime.hass.data[DOMAIN].entries.values():
            if isinstance(runtime, RuntimeData):
                self._record_power(runtime)

    def _record_power(self, runtime: RuntimeData) -> None:
        """Retain validated recent power samples without fabricating missing data."""
        snapshot = runtime.coordinator.data
        if snapshot is None or snapshot.power is None:
            return
        value = snapshot.power.value
        if value is None or snapshot.power.quality not in {
            DataQuality.VALID,
            DataQuality.ESTIMATED,
        }:
            return
        sample = PowerMeasurement(
            miner_id=snapshot.identity.miner_id,
            power_w=value,
            observed_at=snapshot.observed_at,
            source_id=snapshot.power.source_id,
            valid_for_seconds=max(
                1,
                int(
                    (
                        runtime.coordinator.update_interval or timedelta(seconds=60)
                    ).total_seconds()
                    * 2
                ),
            ),
        )
        if not any(
            item.miner_id == sample.miner_id
            and item.observed_at == sample.observed_at
            and item.source_id == sample.source_id
            for item in self._runtime.power_samples
        ):
            self._runtime.power_samples.append(sample)
        del self._runtime.power_samples[:-10000]

    def _selected_miner_ids(self) -> tuple[str, ...]:
        candidates: tuple[str, ...]
        if self._runtime.assignment.scope is AssignmentScope.GLOBAL:
            candidates = tuple(
                item.identity.miner_id
                for runtime in self._runtime.hass.data[DOMAIN].entries.values()
                if isinstance(runtime, RuntimeData)
                and (item := runtime.coordinator.data) is not None
            )
        elif self._runtime.assignment.scope is AssignmentScope.MINER:
            candidates = self._runtime.miner_ids or (
                self._runtime.assignment.target_id,
            )
        elif self._runtime.assignment.scope in (
            AssignmentScope.SITE,
            AssignmentScope.GROUP,
        ):
            candidates = self._runtime.miner_ids
        else:
            return ()
        energy_runtimes = tuple(
            item
            for item in self._runtime.hass.data[DOMAIN].entries.values()
            if isinstance(item, EnergyRuntimeData)
        )
        profiles = tuple(item.profile for item in energy_runtimes)
        assignments = tuple(
            assignment for item in energy_runtimes for assignment in item.assignments
        )
        snapshots = tuple(
            item.coordinator.data
            for item in energy_runtimes
            if item.coordinator.data is not None
        )
        now = datetime.now(UTC)
        site_id = (
            self._runtime.assignment.target_id
            if self._runtime.assignment.scope is AssignmentScope.SITE
            else None
        )
        group_ids = (
            (self._runtime.assignment.target_id,)
            if self._runtime.assignment.scope is AssignmentScope.GROUP
            else ()
        )
        return tuple(
            miner_id
            for miner_id in candidates
            if resolve_effective_tariff(
                miner_id,
                site_id,
                group_ids,
                profiles,
                assignments,
                now,
                snapshots,
            ).tariff_id
            == self._runtime.profile.tariff_id
        )

    def _current_power(self) -> Decimal | None:
        """Return power only when every selected miner is currently known."""
        selected = set(self._selected_miner_ids())
        if not selected:
            return None
        values = []
        for runtime in self._runtime.hass.data[DOMAIN].entries.values():
            if not isinstance(runtime, RuntimeData):
                continue
            snapshot = runtime.coordinator.data
            if snapshot is None or snapshot.identity.miner_id not in selected:
                continue
            if (
                snapshot.power is None
                or snapshot.power.value is None
                or snapshot.power.quality
                not in {DataQuality.VALID, DataQuality.ESTIMATED}
            ):
                return None
            values.append(snapshot.power.value)
        return sum(values, Decimal(0)) if len(values) == len(selected) else None

    def _accounting(self) -> dict[str, Decimal | None]:
        """Account retained samples with conservative tariff coverage."""
        now = datetime.now(UTC)
        if self._key.endswith("month"):
            period_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        elif self._key.endswith("today"):
            period_start = datetime.combine(now.date(), time.min, UTC)
        else:
            period_start = min(
                (
                    sample.observed_at
                    for sample in self._runtime.power_samples
                    if sample.miner_id in self._selected_miner_ids()
                ),
                default=now,
            )
        snapshot = self.coordinator.data
        if snapshot is None or period_start >= now:
            return {"energy": None, "cost": None}
        results = []
        for miner_id in self._selected_miner_ids():
            result = account_power_energy(
                miner_id,
                self._runtime.power_samples,
                snapshot.intervals,
                period_start,
                now,
                max_sample_age=timedelta(minutes=10),
            )
            results.append(result)
        if (
            not results
            or len(results) != len(self._selected_miner_ids())
            or any(not result.intervals for result in results)
        ):
            return {"energy": None, "cost": None}
        currencies = {
            result.currency for result in results if result.currency is not None
        }
        return {
            "energy": sum((item.energy_kwh for item in results), Decimal(0)),
            "cost": (
                sum(
                    (item.cost for item in results if item.cost is not None),
                    Decimal(0),
                )
                if len(currencies) == 1
                and all(item.cost is not None for item in results)
                else None
            ),
        }

    @property
    def available(self) -> bool:
        """Do not synthesize zero values for unimplemented accounting."""
        if not super().available:
            return False
        if self._key in {
            "effective_miner_tariff",
            "energy_data_quality",
        }:
            return True
        return self.native_value is not None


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
    def native_value(self) -> Decimal | int | str | None:
        """Return the current normalized value."""
        return self.entity_description.value_fn(self.coordinator.data)

    @property
    def available(self) -> bool:
        """Hide unavailable and invalid values while retaining the entity."""
        if not super().available and not self.coordinator.has_recent_data:
            return False
        snapshot = self.coordinator.data
        measurement = getattr(snapshot, self.entity_description.key, None)
        if isinstance(measurement, Measurement):
            return measurement.value is not None and measurement.quality not in {
                DataQuality.INVALID,
                DataQuality.UNAVAILABLE,
            }
        return self.native_value is not None


class MinerPoolDiagnosticSensor(CoordinatorEntity, SensorEntity):
    """Expose conservative firmware pool observations and mapping status."""

    _attr_has_entity_name = True
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        coordinator: Any,
        mappings: HomeAssistantWorkerMappingStore,
        key: str,
    ) -> None:
        super().__init__(coordinator)
        self._mappings = mappings
        self._key = key
        self._attr_name = MINER_DIAGNOSTIC_NAMES[key]
        miner_id = coordinator.data.identity.miner_id
        self._attr_translation_key = f"miner_{key}"
        self._attr_unique_id = f"{miner_id}:{key}"
        if key == "assignment_validated_at":
            self._attr_device_class = SensorDeviceClass.TIMESTAMP
        self._attr_device_info = {
            "identifiers": {(DOMAIN, miner_id)},
            "manufacturer": coordinator.data.identity.manufacturer,
            "model": coordinator.data.identity.model,
            "sw_version": coordinator.data.identity.firmware_version,
        }

    @property
    def native_value(self) -> str | int | datetime | None:
        configurations = self.coordinator.data.pool_configurations
        if not configurations:
            return None
        configuration = min(configurations, key=lambda item: item.priority)
        identity = parse_ocean_pool_username(configuration.host, configuration.username)
        mappings = tuple(
            mapping
            for mapping in self._mappings.mappings
            if mapping.miner_id == self.coordinator.data.identity.miner_id
            and mapping.pool_id == "ocean"
            and identity is not None
            and mapping.account_id == identity[0]
            and mapping.worker_id == identity[1]
        )
        if self._key == "primary_pool":
            return configuration.host
        if self._key == "stratum_port":
            return configuration.port
        if self._key == "pool_username":
            return configuration.username
        if self._key == "pool_account":
            if mappings:
                return mappings[0].account_id
            return identity[0] if identity else None
        if self._key == "pool_worker":
            if mappings:
                return mappings[0].worker_id
            return identity[1] if identity else None
        if self._key == "assignment_status":
            if any(
                mapping.status.value in {"conflict", "ambiguous"}
                for mapping in mappings
            ):
                return "conflict"
            if identity is not None and any(
                mapping.account_id != identity[0] or mapping.worker_id != identity[1]
                for mapping in mappings
            ):
                return "conflict"
            if mappings:
                return mappings[0].status.value
            return "unassigned"
        if mappings and mappings[0].validated_at is not None:
            return mappings[0].validated_at
        return None


def _measurement_value(snapshot: MinerSnapshot, field: str) -> Decimal | None:
    """Extract a normalized measurement value."""
    measurement = getattr(snapshot, field)
    return None if measurement is None else measurement.value


def _scaled_measurement_value(
    snapshot: MinerSnapshot, field: str, divisor: Decimal
) -> Decimal | None:
    """Scale one canonical adapter value for a readable entity unit."""
    value = _measurement_value(snapshot, field)
    return value / divisor if value is not None else None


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
        self._attr_suggested_display_precision = {
            "network_hashrate": 3,
            "difficulty_adjustment": 3,
            "retarget_progress": 3,
            "fastest_fee": 1,
            "half_hour_fee": 1,
            "hour_fee": 1,
            "economy_fee": 1,
            "minimum_fee": 1,
            "avg_block_fees": 8,
            "avg_tx_fee": 0,
            "total_miners_reward": 4,
        }.get(key)
        if device_class is SensorDeviceClass.TIMESTAMP or key == "latest_block_miner":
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
        value = getattr(self.coordinator.data, field)
        if self._key == "network_hashrate" and value is not None:
            return value / Decimal("1000000000000000000")
        return value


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
        self._attr_suggested_display_precision = (
            3 if key in {"ocean_pool_hashrate", "ocean_network_share"} else None
        )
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
    _attr_native_unit_of_measurement = "GH/s"
    _attr_suggested_display_precision = 3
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
        return (
            measurement.value / Decimal(1_000_000_000)
            if measurement is not None and measurement.value is not None
            else None
        )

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
    _attr_native_unit_of_measurement = "GH/s"
    _attr_suggested_display_precision = 3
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
            return (
                measurement.value / Decimal(1_000_000_000)
                if measurement is not None and measurement.value is not None
                else None
            )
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


class OceanWorkerAssignmentSensor(CoordinatorEntity, SensorEntity):
    """Show one side of the persistent miner-worker relationship."""

    _attr_has_entity_name = True
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, runtime: OceanRuntimeData, worker_id: str, field: str) -> None:
        super().__init__(runtime.account)
        self._runtime = runtime
        self._worker_id = worker_id
        self._field = field
        self._attr_name = {
            "miner": "Assigned miner",
            "status": "Miner assignment status",
            "validated_at": "Last miner assignment confirmation",
        }[field]
        worker_digest = sha256(worker_id.encode()).hexdigest()[:24]
        self._attr_translation_key = f"ocean_worker_assigned_{field}"
        self._attr_unique_id = (
            f"{DOMAIN}:{runtime.provider_instance_id}:worker:{worker_digest}:"
            f"assigned_{field}"
        )
        if field == "validated_at":
            self._attr_device_class = SensorDeviceClass.TIMESTAMP
        self._attr_device_info = {
            "identifiers": {
                (DOMAIN, f"{runtime.provider_instance_id}:worker:{worker_digest}")
            },
            "manufacturer": "OCEAN",
            "model": "Mining worker",
            "via_device": (DOMAIN, runtime.provider_instance_id),
        }
        self._remove_mapping_listener = runtime.mappings.async_add_listener(
            self.async_write_ha_state
        )

    async def async_will_remove_from_hass(self) -> None:
        """Remove the integration-scoped relationship listener."""
        self._remove_mapping_listener()
        await super().async_will_remove_from_hass()

    @property
    def native_value(self) -> str | datetime | None:
        mapping = next(
            (
                item
                for item in self._runtime.mappings.mappings
                if item.pool_id == "ocean"
                and item.account_id == self.coordinator.account_id
                and item.worker_id == self._worker_id
            ),
            None,
        )
        if self._field == "miner":
            return mapping.miner_id if mapping is not None else None
        if self._field == "status":
            return mapping.status.value if mapping is not None else "unassigned"
        return mapping.validated_at if mapping is not None else None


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

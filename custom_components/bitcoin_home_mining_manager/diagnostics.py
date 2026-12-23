"""Privacy-preserving diagnostics for one configured miner."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from . import EnergyRuntimeData, MempoolRuntimeData, OceanRuntimeData, RuntimeData
from .const import (
    CONF_PROVIDER_TYPE,
    CORE_SCHEMA_VERSION,
    DOMAIN,
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_OCEAN,
    ENTRY_TYPE_POOL_ACCOUNT,
    LEGACY_CONF_ENTRY_TYPE,
)
from .models import CapabilityId


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant,
    entry: ConfigEntry[
        RuntimeData | MempoolRuntimeData | OceanRuntimeData | EnergyRuntimeData
    ],
) -> dict[str, Any]:
    """Return allow-listed diagnostics without hostnames or provider payloads."""
    if (
        entry.data.get(
            CONF_PROVIDER_TYPE,
            entry.data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
        )
        == ENTRY_TYPE_ENERGY
    ):
        runtime = entry.runtime_data
        assert isinstance(runtime, EnergyRuntimeData)
        snapshot = runtime.coordinator.data
        return {
            "integration": {
                "domain": DOMAIN,
                "schema_version": CORE_SCHEMA_VERSION,
                "version": "0.1.0-dev",
            },
            "provider": {
                "type": ENTRY_TYPE_ENERGY,
                "provider_instance_id": runtime.provider_instance_id,
                "tariff_type": runtime.profile.tariff_type.value,
                "assignment_scope": runtime.assignment.scope.value,
                "assignment_count": len(runtime.assignments),
                "assignment_status": (
                    "conflict"
                    if runtime.assignment.scope.value == "group"
                    and runtime.assignment.priority is None
                    else "configured"
                ),
                "enabled": runtime.profile.enabled,
                "fallback_enabled": runtime.profile.fallback_enabled,
                "currency": runtime.profile.currency,
                "persistence_version": 1,
            },
            "sites": {
                "count": 1 if runtime.assignment.scope.value == "site" else 0,
                "site_id_exported": False,
            },
            "miners": {
                "assigned_count": len(runtime.miner_ids),
                "miner_ids_exported": False,
                "measurement_source": "not_configured",
            },
            "data": {
                "quality": (
                    snapshot.quality.value if snapshot is not None else "unavailable"
                ),
                "interval_count": (
                    len(snapshot.intervals) if snapshot is not None else 0
                ),
                "missing_intervals_exported": False,
                "last_update": _isoformat(
                    snapshot.observed_at if snapshot is not None else None
                ),
                "last_error_class": (
                    runtime.coordinator.last_exception.__class__.__name__
                    if runtime.coordinator.last_exception is not None
                    else None
                ),
            },
            "dashboard": {
                **_dashboard_diagnostics(hass),
            },
            "privacy": {
                "entity_ids_exported": False,
                "raw_attributes_exported": False,
                "prices_exported": False,
                "read_only": True,
            },
        }
    if entry.data.get(
        CONF_PROVIDER_TYPE,
        entry.data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
    ) in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN):
        runtime = entry.runtime_data
        assert isinstance(runtime, OceanRuntimeData)
        return {
            "integration": {
                "domain": DOMAIN,
                "schema_version": CORE_SCHEMA_VERSION,
                "version": "0.1.0-dev",
            },
            "provider": {
                "type": ENTRY_TYPE_POOL_ACCOUNT,
                "provider_instance_id": runtime.provider_instance_id,
                "shared_mempool_entry": True,
                "pool_contract": "documented_mempool",
                "account_enabled": runtime.account is not None,
                "worker_contract": (
                    "LIVE_CONFIRMED_SCHEMA_READ_ONLY"
                    if runtime.account is not None
                    else "NOT_CONFIGURED"
                ),
                "production_activation": False,
            },
            "coordinators": {
                key: {
                    "last_update_success": coordinator.last_update_success,
                    "last_error_class": (
                        coordinator.last_exception.__class__.__name__
                        if coordinator.last_exception is not None
                        else None
                    ),
                    "observed_at": _isoformat(
                        coordinator.data.observed_at
                        if coordinator.data is not None
                        and hasattr(coordinator.data, "observed_at")
                        else None
                    ),
                    "update_interval": (
                        int(coordinator.update_interval.total_seconds())
                        if coordinator.update_interval is not None
                        else None
                    ),
                }
                for key, coordinator in (
                    ("info", runtime.info),
                    ("blocks", runtime.blocks),
                    ("history", runtime.history),
                    *(
                        (("account", runtime.account),)
                        if runtime.account is not None
                        else ()
                    ),
                )
            },
            "data": {
                "quality": (
                    runtime.info.data.quality.value
                    if runtime.info.data is not None
                    else "unavailable"
                ),
                "detected_workers": (
                    len(runtime.account.data.workers)
                    if runtime.account is not None and runtime.account.data is not None
                    else 0
                ),
                "data_quality": (
                    "valid"
                    if runtime.account is not None and runtime.account.data is not None
                    else "unavailable"
                ),
                "mapping_status_counts": {
                    status: sum(
                        mapping.status.value == status
                        for mapping in runtime.mappings.mappings
                    )
                    for status in {
                        mapping.status.value for mapping in runtime.mappings.mappings
                    }
                },
            },
            "dashboard": {
                **_dashboard_diagnostics(hass),
            },
            "privacy": {
                "account_or_worker_data_exported": False,
                "raw_provider_payload_exported": False,
            },
        }
    if (
        entry.data.get(
            CONF_PROVIDER_TYPE,
            entry.data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
        )
        == ENTRY_TYPE_MEMPOOL
    ):
        runtime = entry.runtime_data
        assert isinstance(runtime, MempoolRuntimeData)
        return {
            "integration": {
                "domain": DOMAIN,
                "schema_version": CORE_SCHEMA_VERSION,
                "version": "0.1.0-dev",
            },
            "provider": {
                "type": ENTRY_TYPE_MEMPOOL,
                "provider_instance_id": runtime.provider_instance_id,
                "currencies": list(runtime.prices.currencies),
            },
            "coordinators": {
                key: {
                    "last_update_success": coordinator.last_update_success,
                    "last_error_class": (
                        coordinator.last_exception.__class__.__name__
                        if coordinator.last_exception is not None
                        else None
                    ),
                    "observed_at": _isoformat(
                        coordinator.data.observed_at
                        if coordinator.data is not None
                        else None
                    ),
                }
                for key, coordinator in (
                    ("prices", runtime.prices),
                    ("network", runtime.network),
                    ("difficulty", runtime.difficulty),
                )
            },
            "dashboard": {
                **_dashboard_diagnostics(hass),
            },
            "privacy": {
                "base_url_exported": False,
                "raw_provider_payload_exported": False,
            },
        }
    coordinator = entry.runtime_data.coordinator
    snapshot = coordinator.data
    capabilities = await coordinator.adapter.async_get_capabilities()
    return {
        "integration": {
            "domain": DOMAIN,
            "schema_version": CORE_SCHEMA_VERSION,
            "version": "0.1.0-dev",
        },
        "miner": {
            "miner_id": snapshot.identity.miner_id,
            "model": snapshot.identity.model,
            "manufacturer": snapshot.identity.manufacturer,
            "hardware_revision": snapshot.identity.hardware_revision,
            "firmware_family": snapshot.identity.firmware_family,
            "firmware_version": snapshot.identity.firmware_version,
            "identity_source": snapshot.identity.identity_source,
        },
        "coordinator": {
            "last_update_success": coordinator.last_update_success,
            "last_successful_update": _isoformat(coordinator.last_successful_update),
            "last_error_class": coordinator.last_error_class,
            "scan_interval": coordinator.configured_scan_interval,
        },
        "data": {
            "connection_state": snapshot.connection_state.value,
            "quality": {
                key: getattr(snapshot, key).quality.value
                if getattr(snapshot, key) is not None
                else "unavailable"
                for key in (
                    "hashrate",
                    "power",
                    "chip_temperature",
                    "vr_temperature",
                    "fan_speed",
                )
            },
        },
        "capabilities": {
            capability.id.value: {
                "status": capability.status.value,
                "evidence": capability.evidence,
                "reason": capability.reason,
            }
            for capability in capabilities.capabilities.values()
        }
        | {
            capability.value: "unknown"
            for capability in CapabilityId
            if capability not in capabilities.capabilities
        },
        "dashboard": {
            **_dashboard_diagnostics(hass),
        },
        "privacy": {
            "network_and_pool_data_exported": False,
            "raw_provider_payload_exported": False,
        },
    }


def _isoformat(value: Any) -> str | None:
    """Serialize datetime-like values without exposing unrelated objects."""
    return value.isoformat() if value is not None else None


def _dashboard_diagnostics(hass: HomeAssistant) -> dict[str, Any]:
    """Summarize dashboard lifecycle without exposing provider configuration."""
    from .services.dashboard_snapshot import build_dashboard_snapshot

    snapshot = build_dashboard_snapshot(hass)
    return {
        "schema_version": CORE_SCHEMA_VERSION,
        "frontend_registered": bool(
            hass.data.get(f"{DOMAIN}_frontend_registered", False)
        ),
        "websocket_registered": bool(
            hass.data.get(f"{DOMAIN}_websocket_registered", False)
        ),
        "active_subscriptions": hass.data.get(
            f"{DOMAIN}_dashboard_subscription_count", 0
        ),
        "last_successful_snapshot": _isoformat(
            hass.data.get(f"{DOMAIN}_dashboard_last_snapshot")
        ),
        "available_modules": {
            name: value
            for name, value in snapshot.capabilities.as_dict().items()
            if name.endswith("_available")
        },
        "data_quality": {
            "fleet": snapshot.fleet.quality.value,
            "alerts": len(snapshot.alerts),
        },
        "read_only": True,
        "transport": "websocket",
        "secrets_exported": False,
    }

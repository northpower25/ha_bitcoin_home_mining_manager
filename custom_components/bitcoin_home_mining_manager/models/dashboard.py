"""Immutable, privacy-safe dashboard contracts."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from enum import Enum, StrEnum
from math import isfinite
from types import MappingProxyType
from typing import Any

from .measurement import as_utc


def dashboard_json(value: Any) -> Any:
    """Convert an allow-listed value into a safe JSON-compatible value."""
    if value is None or isinstance(value, (str, int, bool)):
        return value
    if isinstance(value, float):
        return value if isfinite(value) else None
    if isinstance(value, Decimal):
        if not value.is_finite():
            return None
        converted = float(value)
        return converted if isfinite(converted) else None
    if isinstance(value, datetime):
        return as_utc(value).isoformat()
    if isinstance(value, Enum):
        return value.value
    if isinstance(value, tuple | list):
        return [dashboard_json(item) for item in value]
    if isinstance(value, Mapping):
        return {str(key): dashboard_json(item) for key, item in value.items()}
    raise TypeError(f"unsupported dashboard value: {type(value).__name__}")


class DashboardDataQuality(StrEnum):
    """Availability and confidence of dashboard data."""

    VALID = "valid"
    ESTIMATED = "estimated"
    STALE = "stale"
    UNAVAILABLE = "unavailable"
    INVALID = "invalid"
    UNKNOWN = "unknown"


@dataclass(frozen=True, slots=True)
class DashboardAlert:
    """One non-sensitive dashboard condition."""

    code: str
    section: str
    severity: str
    message: str

    def as_dict(self) -> dict[str, Any]:
        """Return the safe alert representation."""
        return {
            "code": self.code,
            "section": self.section,
            "severity": self.severity,
            "message": self.message,
        }


@dataclass(frozen=True, slots=True)
class DashboardCapabilitySet:
    """Configured dashboard inputs and currently available inputs."""

    miners_configured: bool
    miners_available: bool
    pools_configured: bool
    pools_available: bool
    network_configured: bool
    network_available: bool
    energy_configured: bool
    energy_available: bool
    subscriptions: bool = True
    read_only: bool = True

    def as_dict(self) -> dict[str, Any]:
        """Return compatibility booleans plus explicit lifecycle state."""
        return {
            "miners": self.miners_configured,
            "pools": self.pools_configured,
            "network": self.network_configured,
            "energy": self.energy_configured,
            "miners_configured": self.miners_configured,
            "miners_available": self.miners_available,
            "pools_configured": self.pools_configured,
            "pools_available": self.pools_available,
            "network_configured": self.network_configured,
            "network_available": self.network_available,
            "energy_configured": self.energy_configured,
            "energy_available": self.energy_available,
            "subscriptions": self.subscriptions,
            "read_only": self.read_only,
        }


@dataclass(frozen=True, slots=True)
class DashboardFleet:
    """Conservative fleet summary including configured miners."""

    total: int
    online: int
    offline: int
    unknown: int
    hashrate_hs: Decimal | None
    power_w: Decimal | None
    efficiency_j_per_th: Decimal | None
    quality: DashboardDataQuality

    def as_dict(self) -> dict[str, Any]:
        """Return a JSON-safe representation."""
        return dashboard_json(
            {
                "total": self.total,
                "online": self.online,
                "offline": self.offline,
                "unknown": self.unknown,
                "hashrate_hs": self.hashrate_hs,
                "power_w": self.power_w,
                "efficiency_j_per_th": self.efficiency_j_per_th,
                "quality": self.quality,
            }
        )


@dataclass(frozen=True, slots=True)
class MinerDashboardSnapshot:
    """One miner projection with no endpoint or pool credentials."""

    miner_id: str
    manufacturer: str | None
    model: str | None
    firmware_family: str | None
    firmware_version: str | None
    connection_state: str
    available: bool
    observed_at: datetime | None
    data_age_seconds: int | None
    quality: DashboardDataQuality
    pool_id: str | None
    worker_id: str | None
    worker_mapping_status: str | None
    measurements: tuple[tuple[str, Mapping[str, Any] | None], ...]
    counters: tuple[tuple[str, int | None], ...]
    history_entities: Mapping[str, str]
    uptime_seconds: int | None
    best_difficulty: int | None

    def __post_init__(self) -> None:
        """Freeze nested allow-list projections."""
        object.__setattr__(
            self,
            "measurements",
            tuple(
                (name, _freeze_dict(value) if value is not None else None)
                for name, value in self.measurements
            ),
        )
        object.__setattr__(
            self, "history_entities", _freeze_dict(self.history_entities)
        )
        if self.observed_at is not None:
            object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    def as_dict(self) -> dict[str, Any]:
        """Return a JSON-safe representation."""
        return dashboard_json(
            {
                "miner_id": self.miner_id,
                "manufacturer": self.manufacturer,
                "model": self.model,
                "firmware_family": self.firmware_family,
                "firmware_version": self.firmware_version,
                "connection_state": self.connection_state,
                "available": self.available,
                "observed_at": self.observed_at,
                "data_age_seconds": self.data_age_seconds,
                "quality": self.quality,
                "pool_id": self.pool_id,
                "worker_id": self.worker_id,
                "worker_mapping_status": self.worker_mapping_status,
                "measurements": dict(self.measurements),
                "counters": dict(self.counters),
                "history_entities": self.history_entities,
                "uptime_seconds": self.uptime_seconds,
                "best_difficulty": self.best_difficulty,
            }
        )


@dataclass(frozen=True, slots=True)
class PoolDashboardSnapshot:
    """Privacy-filtered pool, account aggregate, and worker projection."""

    pool_id: str
    name: str
    available: bool
    observed_at: datetime | None
    data_age_seconds: int | None
    quality: DashboardDataQuality
    values: Mapping[str, Any]

    def __post_init__(self) -> None:
        """Freeze nested allow-list values."""
        object.__setattr__(self, "values", _freeze_dict(self.values))
        if self.observed_at is not None:
            object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    def as_dict(self) -> dict[str, Any]:
        """Return a JSON-safe representation."""
        return dashboard_json(
            {
                "pool_id": self.pool_id,
                "name": self.name,
                "available": self.available,
                "observed_at": self.observed_at,
                "data_age_seconds": self.data_age_seconds,
                "quality": self.quality,
                **self.values,
            }
        )


@dataclass(frozen=True, slots=True)
class NetworkDashboardSnapshot:
    """One configured Bitcoin network data source."""

    available: bool
    observed_at: datetime | None
    data_age_seconds: int | None
    quality: DashboardDataQuality
    values: Mapping[str, Any]

    def __post_init__(self) -> None:
        """Freeze nested allow-list values."""
        object.__setattr__(self, "values", _freeze_dict(self.values))
        if self.observed_at is not None:
            object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    def as_dict(self) -> dict[str, Any]:
        """Return a JSON-safe representation."""
        return dashboard_json(
            {
                "available": self.available,
                "observed_at": self.observed_at,
                "data_age_seconds": self.data_age_seconds,
                "quality": self.quality,
                **self.values,
            }
        )


@dataclass(frozen=True, slots=True)
class EnergyDashboardSnapshot:
    """One configured read-only energy or tariff projection."""

    name: str
    available: bool
    observed_at: datetime | None
    data_age_seconds: int | None
    quality: DashboardDataQuality
    values: Mapping[str, Any]

    def __post_init__(self) -> None:
        """Freeze nested allow-list values."""
        object.__setattr__(self, "values", _freeze_dict(self.values))
        if self.observed_at is not None:
            object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    def as_dict(self) -> dict[str, Any]:
        """Return a JSON-safe representation."""
        return dashboard_json(
            {
                "name": self.name,
                "available": self.available,
                "observed_at": self.observed_at,
                "data_age_seconds": self.data_age_seconds,
                "quality": self.quality,
                **self.values,
            }
        )


@dataclass(frozen=True, slots=True)
class DashboardSnapshot:
    """Complete immutable dashboard snapshot."""

    schema_version: int
    generated_at: datetime
    capabilities: DashboardCapabilitySet
    fleet: DashboardFleet
    miners: tuple[MinerDashboardSnapshot, ...]
    pools: tuple[PoolDashboardSnapshot, ...]
    network: tuple[NetworkDashboardSnapshot, ...]
    energy: tuple[EnergyDashboardSnapshot, ...]
    alerts: tuple[DashboardAlert, ...] = ()

    def __post_init__(self) -> None:
        """Canonicalize values exposed by the versioned contract."""
        if self.schema_version != 1:
            raise ValueError("unsupported dashboard schema version")
        object.__setattr__(self, "generated_at", as_utc(self.generated_at))
        object.__setattr__(self, "miners", tuple(self.miners))
        object.__setattr__(self, "pools", tuple(self.pools))
        object.__setattr__(self, "network", tuple(self.network))
        object.__setattr__(self, "energy", tuple(self.energy))
        object.__setattr__(self, "alerts", tuple(self.alerts))

    def as_dict(self) -> dict[str, Any]:
        """Return the complete JSON-safe snapshot."""
        return dashboard_json(
            {
                "schema_version": self.schema_version,
                "generated_at": self.generated_at,
                "capabilities": self.capabilities.as_dict(),
                "fleet": self.fleet.as_dict(),
                "miners": [miner.as_dict() for miner in self.miners],
                "pools": [pool.as_dict() for pool in self.pools],
                "network": [network.as_dict() for network in self.network],
                "energy": [energy.as_dict() for energy in self.energy],
                "alerts": [alert.as_dict() for alert in self.alerts],
            }
        )

    def section(self, section: str, *, miner_id: str | None = None) -> dict[str, Any]:
        """Return a versioned subset without exposing unrelated sections."""
        base = {
            "schema_version": self.schema_version,
            "generated_at": dashboard_json(self.generated_at),
        }
        if section == "miner":
            miner = next(
                (item for item in self.miners if item.miner_id == miner_id), None
            )
            return base | {"miner": miner.as_dict() if miner is not None else None}
        values = {
            "miners": [miner.as_dict() for miner in self.miners],
            "pools": [pool.as_dict() for pool in self.pools],
            "network": [network.as_dict() for network in self.network],
            "energy": [energy.as_dict() for energy in self.energy],
        }
        return base | {section: values[section]}


DashboardCapabilities = DashboardCapabilitySet
DashboardMiner = MinerDashboardSnapshot


def _freeze_dict(value: Mapping[str, Any]) -> Mapping[str, Any]:
    """Copy allow-list data before storing it in an immutable snapshot."""
    frozen: dict[str, Any] = {}
    for key, item in dashboard_json(value).items():
        if isinstance(item, dict):
            frozen[str(key)] = _freeze_dict(item)
        elif isinstance(item, list):
            frozen[str(key)] = tuple(
                _freeze_dict(child) if isinstance(child, dict) else child
                for child in item
            )
        else:
            frozen[str(key)] = item
    return MappingProxyType(frozen)

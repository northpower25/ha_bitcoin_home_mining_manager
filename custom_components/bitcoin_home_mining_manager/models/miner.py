"""Normalized miner identity and snapshot contracts."""

from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum

from .measurement import Measurement, as_utc


class MinerConnectionState(StrEnum):
    """Connection state reported by a provider."""

    ONLINE = "online"
    OFFLINE = "offline"
    UNKNOWN = "unknown"


@dataclass(frozen=True, slots=True)
class MinerIdentity:
    """Stable and descriptive identity of a miner."""

    miner_id: str
    manufacturer: str
    model: str
    hardware_revision: str | None
    firmware_family: str
    firmware_version: str | None
    stable_hardware_id: str
    identity_source: str

    def __post_init__(self) -> None:
        """Reject empty identity fields."""
        required = (
            self.miner_id,
            self.manufacturer,
            self.model,
            self.firmware_family,
            self.stable_hardware_id,
            self.identity_source,
        )
        if any(not value.strip() for value in required):
            raise ValueError("identity fields must not be empty")


@dataclass(frozen=True, slots=True)
class MinerSnapshot:
    """A point-in-time normalized miner state."""

    identity: MinerIdentity
    connection_state: MinerConnectionState
    hashrate: Measurement | None
    power: Measurement | None
    chip_temperature: Measurement | None
    vr_temperature: Measurement | None
    fan_speed: Measurement | None
    accepted_shares: int | None
    rejected_shares: int | None
    uptime_seconds: int | None
    active_pool: str | None
    observed_at: datetime

    def __post_init__(self) -> None:
        """Validate counters and canonicalize the observation time."""
        for name in ("accepted_shares", "rejected_shares", "uptime_seconds"):
            value = getattr(self, name)
            if value is not None and value < 0:
                raise ValueError(f"{name} must not be negative")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

"""Per-instance multi-miner identity and registration management."""

from __future__ import annotations

from dataclasses import dataclass

from .models import MinerIdentity, MinerIdentityConflictError


@dataclass(frozen=True, slots=True)
class MinerRegistration:
    """A config entry's registered miner identity."""

    entry_id: str
    host: str
    identity: MinerIdentity


class DeviceManager:
    """Manage many miners without using IP addresses as durable identities."""

    def __init__(self) -> None:
        """Initialize an empty per-Home-Assistant-instance registry."""
        self._by_entry: dict[str, MinerRegistration] = {}
        self._by_miner: dict[str, MinerRegistration] = {}

    def register(
        self, entry_id: str, host: str, identity: MinerIdentity
    ) -> MinerRegistration:
        """Register a device and reject duplicate stable identities."""
        normalized_host = host.strip().rstrip("/").casefold()
        existing = self._by_miner.get(identity.miner_id)
        if existing and existing.entry_id != entry_id:
            raise MinerIdentityConflictError(
                "stable miner identity is already configured"
            )
        current = self._by_entry.get(entry_id)
        if current and current.identity.miner_id != identity.miner_id:
            if identity.identity_source == "firmware-host-fallback":
                raise MinerIdentityConflictError(
                    "host fallback identity changed; treat the host as a new miner"
                )
            raise MinerIdentityConflictError("config entry changed miner identity")
        registration = MinerRegistration(entry_id, normalized_host, identity)
        self._by_entry[entry_id] = registration
        self._by_miner[identity.miner_id] = registration
        return registration

    def find_miner_id(self, miner_id: str) -> MinerRegistration | None:
        """Look up a stable miner id."""
        return self._by_miner.get(miner_id)

    def unregister(self, entry_id: str) -> None:
        """Remove one miner without affecting other registrations."""
        current = self._by_entry.pop(entry_id, None)
        if current and self._by_miner.get(current.identity.miner_id) == current:
            del self._by_miner[current.identity.miner_id]

    def registrations(self) -> tuple[MinerRegistration, ...]:
        """Return an immutable view suitable for diagnostics and tests."""
        return tuple(self._by_entry.values())

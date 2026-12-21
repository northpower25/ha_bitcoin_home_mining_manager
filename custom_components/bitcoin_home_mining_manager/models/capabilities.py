"""Capability declarations for provider feature negotiation."""

from collections.abc import Mapping
from dataclasses import dataclass, field
from enum import StrEnum
from types import MappingProxyType
from typing import Any


class CapabilityId(StrEnum):
    """Known capabilities; unknown capabilities are never treated as supported."""

    READ_TELEMETRY = "READ_TELEMETRY"
    READ_ASIC_DETAILS = "READ_ASIC_DETAILS"
    READ_POOL_CONFIGURATION = "READ_POOL_CONFIGURATION"
    READ_FIRMWARE_INFORMATION = "READ_FIRMWARE_INFORMATION"
    RESTART = "RESTART"
    PAUSE_MINING = "PAUSE_MINING"
    CHANGE_POOL = "CHANGE_POOL"
    SET_ASIC_FREQUENCY = "SET_ASIC_FREQUENCY"
    SET_CORE_VOLTAGE = "SET_CORE_VOLTAGE"
    FIRMWARE_UPDATE = "FIRMWARE_UPDATE"


class SupportStatus(StrEnum):
    """Proof-backed support status."""

    SUPPORTED = "supported"
    UNSUPPORTED = "unsupported"
    UNKNOWN = "unknown"


@dataclass(frozen=True, slots=True)
class Capability:
    """A single capability declaration."""

    id: CapabilityId
    status: SupportStatus
    evidence: str
    reason: str | None = None
    parameters: Mapping[str, Any] = field(default_factory=lambda: MappingProxyType({}))
    limits: Mapping[str, Any] = field(default_factory=lambda: MappingProxyType({}))

    def __post_init__(self) -> None:
        """Ensure unsupported declarations explain their status."""
        if self.status is SupportStatus.SUPPORTED and not self.evidence.strip():
            raise ValueError("supported capabilities require evidence")
        if self.status is not SupportStatus.SUPPORTED and not (
            self.reason or self.evidence
        ):
            raise ValueError("unavailable capability status requires an explanation")


@dataclass(frozen=True, slots=True)
class CapabilitySet:
    """A read-only collection of capabilities."""

    capabilities: Mapping[CapabilityId, Capability]

    @classmethod
    def from_capabilities(cls, *capabilities: Capability) -> "CapabilitySet":
        """Build a set and reject duplicate identifiers."""
        values = {capability.id: capability for capability in capabilities}
        if len(values) != len(capabilities):
            raise ValueError("capability ids must be unique")
        return cls(MappingProxyType(values))

    def get(self, capability_id: CapabilityId) -> Capability:
        """Return a declaration, defaulting absent IDs to unknown."""
        return self.capabilities.get(
            capability_id,
            Capability(
                id=capability_id,
                status=SupportStatus.UNKNOWN,
                evidence="not declared by provider",
            ),
        )

    def supports(self, capability_id: CapabilityId) -> bool:
        """Return true only for explicitly supported declarations."""
        return self.get(capability_id).status is SupportStatus.SUPPORTED

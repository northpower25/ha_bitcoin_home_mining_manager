"""Public normalized models for the integration."""

from .capabilities import Capability, CapabilityId, CapabilitySet, SupportStatus
from .errors import (
    MinerConnectionError,
    MinerIdentityConflictError,
    MinerInvalidDataError,
    MinerProtocolError,
    MinerTimeoutError,
    MinerUnsupportedFirmwareError,
)
from .measurement import DataQuality, Measurement
from .miner import MinerConnectionState, MinerIdentity, MinerSnapshot

__all__ = [
    "Capability",
    "CapabilityId",
    "CapabilitySet",
    "DataQuality",
    "Measurement",
    "MinerConnectionError",
    "MinerConnectionState",
    "MinerIdentity",
    "MinerIdentityConflictError",
    "MinerInvalidDataError",
    "MinerProtocolError",
    "MinerSnapshot",
    "MinerTimeoutError",
    "MinerUnsupportedFirmwareError",
    "SupportStatus",
]

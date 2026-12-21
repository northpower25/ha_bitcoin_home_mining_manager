"""Public normalized models for the integration."""

from .bitcoin_network import BitcoinDifficultySnapshot, BitcoinNetworkSnapshot
from .bitcoin_price import BitcoinPrice, BitcoinPriceSnapshot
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
from .provider_status import ProviderStatus

__all__ = [
    "Capability",
    "CapabilityId",
    "CapabilitySet",
    "BitcoinDifficultySnapshot",
    "BitcoinNetworkSnapshot",
    "BitcoinPrice",
    "BitcoinPriceSnapshot",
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
    "ProviderStatus",
]

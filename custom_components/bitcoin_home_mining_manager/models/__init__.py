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
from .miner import (
    MinerConnectionState,
    MinerIdentity,
    MinerPoolConfiguration,
    MinerSnapshot,
)
from .pool import (
    PoolBlock,
    PoolCapabilitySet,
    PoolContractStatus,
    PoolHashratePoint,
    PoolHistory,
    PoolSnapshot,
)
from .pool_account import PoolAccount, PoolAccountSnapshot
from .pool_correlation import (
    PoolCorrelation,
    PoolCorrelationClassification,
    PoolCorrelationStatus,
)
from .pool_worker import PoolWorker, PoolWorkerSnapshot, WorkerActivityStatus
from .provider_status import ProviderStatus
from .worker_mapping import (
    PoolWorkerMapping,
    WorkerMapping,
    WorkerMappingSource,
    WorkerMappingStatus,
)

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
    "MinerPoolConfiguration",
    "MinerIdentityConflictError",
    "MinerInvalidDataError",
    "MinerProtocolError",
    "MinerSnapshot",
    "MinerTimeoutError",
    "MinerUnsupportedFirmwareError",
    "SupportStatus",
    "ProviderStatus",
    "PoolAccount",
    "PoolAccountSnapshot",
    "PoolBlock",
    "PoolCapabilitySet",
    "PoolContractStatus",
    "PoolCorrelation",
    "PoolCorrelationClassification",
    "PoolCorrelationStatus",
    "PoolHashratePoint",
    "PoolHistory",
    "PoolSnapshot",
    "PoolWorker",
    "PoolWorkerMapping",
    "PoolWorkerSnapshot",
    "WorkerActivityStatus",
    "WorkerMapping",
    "WorkerMappingSource",
    "WorkerMappingStatus",
]

"""Public normalized models for the integration."""

from .bitcoin_network import BitcoinDifficultySnapshot, BitcoinNetworkSnapshot
from .bitcoin_price import BitcoinPrice, BitcoinPriceSnapshot
from .capabilities import Capability, CapabilityId, CapabilitySet, SupportStatus
from .dashboard import (
    DashboardAlert,
    DashboardCapabilities,
    DashboardCapabilitySet,
    DashboardDataQuality,
    DashboardFleet,
    DashboardMiner,
    DashboardSnapshot,
    EnergyDashboardSnapshot,
    MinerDashboardSnapshot,
    NetworkDashboardSnapshot,
    PoolDashboardSnapshot,
)
from .energy import (
    CALIBRATED_ENERGY_METER,
    EXTERNAL_POWER_METER,
    MINER_INTERNAL_POWER,
    MODEL_ESTIMATE,
    ConditionEvaluation,
    EnergyAccountingInterval,
    EnergyCondition,
    EnergyCostSnapshot,
    EnergyMeasurement,
    EnergyPolicyContext,
    EnergySnapshot,
    MeterSourceType,
    MinerEnergyAssignment,
    PowerMeasurement,
)
from .energy_quality import EnergyQuality, TariffCoverage
from .energy_site import EnergySite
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
from .tariff import (
    EffectiveTariff,
    TariffInterval,
    TariffProfile,
    TariffSnapshot,
    TariffType,
)
from .tariff_assignment import AssignmentScope, TariffAssignment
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
    "ConditionEvaluation",
    "BitcoinDifficultySnapshot",
    "BitcoinNetworkSnapshot",
    "BitcoinPrice",
    "BitcoinPriceSnapshot",
    "DataQuality",
    "DashboardAlert",
    "DashboardCapabilities",
    "DashboardCapabilitySet",
    "DashboardDataQuality",
    "DashboardFleet",
    "DashboardMiner",
    "DashboardSnapshot",
    "EnergyDashboardSnapshot",
    "MinerDashboardSnapshot",
    "NetworkDashboardSnapshot",
    "PoolDashboardSnapshot",
    "EnergyAccountingInterval",
    "EnergyCostSnapshot",
    "EnergyMeasurement",
    "EnergyCondition",
    "EnergyPolicyContext",
    "EnergyQuality",
    "EnergySite",
    "EnergySnapshot",
    "EffectiveTariff",
    "CALIBRATED_ENERGY_METER",
    "EXTERNAL_POWER_METER",
    "MINER_INTERNAL_POWER",
    "MODEL_ESTIMATE",
    "MeterSourceType",
    "Measurement",
    "MinerConnectionError",
    "MinerConnectionState",
    "MinerIdentity",
    "MinerPoolConfiguration",
    "MinerIdentityConflictError",
    "MinerInvalidDataError",
    "MinerProtocolError",
    "MinerSnapshot",
    "MinerEnergyAssignment",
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
    "PowerMeasurement",
    "WorkerActivityStatus",
    "WorkerMapping",
    "WorkerMappingSource",
    "WorkerMappingStatus",
    "AssignmentScope",
    "TariffAssignment",
    "TariffCoverage",
    "TariffInterval",
    "TariffProfile",
    "TariffSnapshot",
    "TariffType",
]

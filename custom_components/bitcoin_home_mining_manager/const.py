"""Constants for Bitcoin Home Mining Manager."""

from typing import Final

DOMAIN: Final = "bitcoin_home_mining_manager"
NAME: Final = "Bitcoin Home Mining Manager"
CORE_SCHEMA_VERSION: Final = 1
API_CONTRACT_VERSION: Final = 1

DEFAULT_SCAN_INTERVAL: Final = 30
MIN_SCAN_INTERVAL: Final = 5
MAX_SCAN_INTERVAL: Final = 300
MAX_OCEAN_POOL_INTERVAL: Final = 86_400
DEFAULT_REQUEST_TIMEOUT: Final = 10
DEFAULT_MEMPOOL_CACHE_TTL: Final = 15
DEFAULT_MEMPOOL_PRICE_INTERVAL: Final = 60
DEFAULT_MEMPOOL_NETWORK_INTERVAL: Final = 120
DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL: Final = 300
DEFAULT_OCEAN_POOL_INFO_INTERVAL: Final = 900
DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL: Final = 300
DEFAULT_OCEAN_POOL_HISTORY_INTERVAL: Final = 3600
DEFAULT_OCEAN_ACCOUNT_INTERVAL: Final = 60
MAX_OCEAN_ACCOUNT_INTERVAL: Final = 3600
DEFAULT_OCEAN_POOL_INTERVAL: Final = DEFAULT_OCEAN_POOL_INFO_INTERVAL
DEFAULT_OCEAN_INFO_INTERVAL: Final = DEFAULT_OCEAN_POOL_INFO_INTERVAL
DEFAULT_OCEAN_BLOCKS_INTERVAL: Final = DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL
DEFAULT_OCEAN_HISTORY_INTERVAL: Final = DEFAULT_OCEAN_POOL_HISTORY_INTERVAL
MIN_OCEAN_POOL_INTERVAL: Final = 60

CONF_PROVIDER_TYPE: Final = "provider_type"
CONF_ENTRY_TYPE: Final = CONF_PROVIDER_TYPE
LEGACY_CONF_ENTRY_TYPE: Final = "entry_type"
ENTRY_TYPE_MINER: Final = "miner"
ENTRY_TYPE_MEMPOOL: Final = "mempool"
ENTRY_TYPE_OCEAN: Final = "ocean"
ENTRY_TYPE_POOL_ACCOUNT: Final = "pool_account"
ENTRY_TYPE_COMPLETE: Final = "complete"
ENTRY_TYPE_ENERGY: Final = "energy"
SETUP_MODULE_MEMPOOL: Final = "mempool"
SETUP_MODULE_MINER: Final = "miner"
SETUP_MODULE_POOL_ACCOUNT: Final = "pool_account"
SETUP_MODULE_WORKERS: Final = "workers"
SETUP_MODULE_ENERGY: Final = "energy"
CONF_SETUP_MODULES: Final = "setup_modules"
CONF_GUIDED_ACTION: Final = "guided_action"
CONF_GUIDED_REUSE_ENTRY: Final = "guided_reuse_entry"
CONF_GUIDED_WORKER: Final = "guided_worker"
CONF_SETUP_MEMPOOL: Final = "setup_mempool"
CONF_SETUP_MINER: Final = "setup_miner"
CONF_SETUP_POOL: Final = "setup_pool"
CONF_COMPLETE_CONFIRM: Final = "complete_confirm"
CONF_MINER_METHOD: Final = "miner_method"
CONF_MINER_DISCOVERY_NETWORK: Final = "miner_discovery_network"
MINER_METHOD_DISCOVERY: Final = "discovery"
MINER_METHOD_MANUAL: Final = "manual"
CONF_HOST: Final = "host"
CONF_MEMPOOL_BASE_URL: Final = "mempool_base_url"
CONF_MEMPOOL_CURRENCIES: Final = "mempool_currencies"
CONF_MEMPOOL_PRICE_INTERVAL: Final = "mempool_price_interval"
CONF_MEMPOOL_NETWORK_INTERVAL: Final = "mempool_network_interval"
CONF_MEMPOOL_DIFFICULTY_INTERVAL: Final = "mempool_difficulty_interval"
CONF_MEMPOOL_ENABLE_NETWORK: Final = "mempool_enable_network_metrics"
CONF_PROVIDER_INSTANCE_ID: Final = "provider_instance_id"
CONF_OCEAN_MEMPOOL_ENTRY_ID: Final = "ocean_mempool_entry_id"
CONF_OCEAN_ACCOUNT_ID: Final = "ocean_account_id"
CONF_OCEAN_ACCOUNT_INTERVAL: Final = "ocean_account_interval"
CONF_OCEAN_POOL_INTERVAL: Final = "ocean_pool_interval"
CONF_OCEAN_INFO_INTERVAL: Final = "ocean_info_interval"
CONF_OCEAN_BLOCKS_INTERVAL: Final = "ocean_blocks_interval"
CONF_OCEAN_HISTORY_INTERVAL: Final = "ocean_history_interval"
CONF_FIRMWARE_FAMILY: Final = "firmware_family"
CONF_MINER_ID: Final = "miner_id"
CONF_STABLE_HARDWARE_ID: Final = "stable_hardware_id"
CONF_IDENTITY_SOURCE: Final = "identity_source"
CONF_MODEL: Final = "model"
CONF_SCAN_INTERVAL: Final = "scan_interval"
CONF_WORKER_MINER_ID: Final = "worker_miner_id"
CONF_WORKER_ID: Final = "worker_id"
CONF_TARIFF_ID: Final = "tariff_id"
CONF_TARIFF_NAME: Final = "tariff_name"
CONF_TARIFF_TYPE: Final = "tariff_type"
CONF_TARIFF_CURRENCY: Final = "tariff_currency"
CONF_TARIFF_FIXED_PRICE: Final = "fixed_price_per_kwh"
CONF_TARIFF_PRICE_ENTITY: Final = "price_entity_id"
CONF_TARIFF_FORECAST_ENTITY: Final = "forecast_entity_id"
CONF_TARIFF_FALLBACK_PRICE: Final = "fallback_price_per_kwh"
CONF_TARIFF_FALLBACK_ENABLED: Final = "fallback_enabled"
CONF_TARIFF_ENABLED: Final = "tariff_enabled"
CONF_ASSIGNMENT_SCOPE: Final = "assignment_scope"
CONF_ASSIGNMENT_TARGET_ID: Final = "assignment_target_id"
CONF_ASSIGNMENT_PRIORITY: Final = "assignment_priority"
CONF_ENERGY_SITE_ID: Final = "energy_site_id"
CONF_ENERGY_MINER_IDS: Final = "energy_miner_ids"
CONF_POWER_ENTITY_ID: Final = "power_entity_id"
CONF_ENERGY_MAX_DATA_AGE: Final = "energy_max_data_age"

TARIFF_TYPE_FIXED: Final = "fixed"
TARIFF_TYPE_DYNAMIC_ENTITY: Final = "dynamic_entity"
TARIFF_TYPE_DYNAMIC_INTERVALS: Final = "dynamic_intervals"
TARIFF_TYPE_ISLAND_FIXED: Final = "island_fixed"
ENERGY_TARIFF_TYPES: Final = (
    TARIFF_TYPE_FIXED,
    TARIFF_TYPE_DYNAMIC_ENTITY,
    TARIFF_TYPE_DYNAMIC_INTERVALS,
    TARIFF_TYPE_ISLAND_FIXED,
)
DEFAULT_ENERGY_MAX_DATA_AGE: Final = 900
MEMPOOL_CURRENCIES: Final = ("USD", "EUR")

FIRMWARE_AXEOS: Final = "axeos"
ATTR_LAST_SUCCESSFUL_UPDATE: Final = "last_successful_update"
ATTR_LAST_ERROR: Final = "last_error"

REDACTED: Final = "**REDACTED**"

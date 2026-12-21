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
MEMPOOL_CURRENCIES: Final = ("USD", "EUR")

FIRMWARE_AXEOS: Final = "axeos"
ATTR_LAST_SUCCESSFUL_UPDATE: Final = "last_successful_update"
ATTR_LAST_ERROR: Final = "last_error"

REDACTED: Final = "**REDACTED**"

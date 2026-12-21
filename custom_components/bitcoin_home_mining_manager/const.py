"""Constants for Bitcoin Home Mining Manager."""

from typing import Final

DOMAIN: Final = "bitcoin_home_mining_manager"
NAME: Final = "Bitcoin Home Mining Manager"
CORE_SCHEMA_VERSION: Final = 1
API_CONTRACT_VERSION: Final = 1

DEFAULT_SCAN_INTERVAL: Final = 30
MIN_SCAN_INTERVAL: Final = 5
MAX_SCAN_INTERVAL: Final = 300
DEFAULT_REQUEST_TIMEOUT: Final = 10

CONF_HOST: Final = "host"
CONF_FIRMWARE_FAMILY: Final = "firmware_family"
CONF_MINER_ID: Final = "miner_id"
CONF_STABLE_HARDWARE_ID: Final = "stable_hardware_id"
CONF_IDENTITY_SOURCE: Final = "identity_source"
CONF_MODEL: Final = "model"
CONF_SCAN_INTERVAL: Final = "scan_interval"

FIRMWARE_AXEOS: Final = "axeos"
ATTR_LAST_SUCCESSFUL_UPDATE: Final = "last_successful_update"
ATTR_LAST_ERROR: Final = "last_error"

REDACTED: Final = "**REDACTED**"

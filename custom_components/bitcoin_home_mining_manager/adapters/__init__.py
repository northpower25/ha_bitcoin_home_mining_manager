"""Firmware adapter contracts and implementations."""

from .axeos import AxeOSAdapter
from .base import MinerAdapter
from .registry import create_adapter, register_adapter, supported_firmware_families

__all__ = [
    "AxeOSAdapter",
    "MinerAdapter",
    "create_adapter",
    "register_adapter",
    "supported_firmware_families",
]

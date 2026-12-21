"""Compatibility import for the explicitly unsupported OCEAN worker coordinator."""

from .ocean_pool import OceanWorkersCoordinator

__all__ = ["OceanWorkersCoordinator"]

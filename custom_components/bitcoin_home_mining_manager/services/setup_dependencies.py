"""Dependency and capability policy for guided setup."""

from __future__ import annotations

from ..const import (
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_POOL_ACCOUNT,
)
from ..models.setup_plan import SetupModule

PROVIDER_ORDER = (
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_POOL_ACCOUNT,
    "workers",
    ENTRY_TYPE_ENERGY,
)

MODULE_PROVIDERS = {
    SetupModule.MEMPOOL: ENTRY_TYPE_MEMPOOL,
    SetupModule.MINER: ENTRY_TYPE_MINER,
    SetupModule.POOL_ACCOUNT: ENTRY_TYPE_POOL_ACCOUNT,
    SetupModule.WORKERS: "workers",
    SetupModule.ENERGY: ENTRY_TYPE_ENERGY,
}

DEPENDENCIES = {
    ENTRY_TYPE_MEMPOOL: (),
    ENTRY_TYPE_MINER: (),
    ENTRY_TYPE_POOL_ACCOUNT: (ENTRY_TYPE_MEMPOOL,),
    "workers": (ENTRY_TYPE_MINER, ENTRY_TYPE_POOL_ACCOUNT),
    ENTRY_TYPE_ENERGY: (),
}


def required_provider_types(
    selected_modules: tuple[SetupModule, ...],
) -> tuple[str, ...]:
    """Resolve provider prerequisites in deterministic setup order."""
    required: set[str] = set()

    def add(provider_type: str) -> None:
        for dependency in DEPENDENCIES[provider_type]:
            add(dependency)
        required.add(provider_type)

    for module in selected_modules:
        add(MODULE_PROVIDERS[module])
    return tuple(provider for provider in PROVIDER_ORDER if provider in required)


def step_dependencies(provider_type: str) -> tuple[str, ...]:
    """Return provider-level prerequisites for one plan step."""
    return DEPENDENCIES[provider_type]

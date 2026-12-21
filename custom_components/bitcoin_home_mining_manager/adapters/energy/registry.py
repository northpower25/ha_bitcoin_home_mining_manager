"""Local registry for explicitly supported read-only energy adapters."""

from collections.abc import Callable
from typing import Any

from homeassistant.core import HomeAssistant

from .base import EnergyAdapter
from .ha_entities import HomeAssistantEntityEnergyAdapter

EnergyAdapterFactory = Callable[..., EnergyAdapter[Any]]
ENERGY_ADAPTERS: dict[str, EnergyAdapterFactory] = {
    "ha_entity": HomeAssistantEntityEnergyAdapter,
    "home_assistant": HomeAssistantEntityEnergyAdapter,
}


def register_energy_adapter(
    provider: str, factory: EnergyAdapterFactory, *, replace: bool = False
) -> None:
    """Register a local adapter factory; replacement is opt-in."""
    key = provider.strip().lower()
    if not key:
        raise ValueError("energy adapter name must not be empty")
    if key in ENERGY_ADAPTERS and not replace:
        raise ValueError(f"energy adapter already registered: {key}")
    ENERGY_ADAPTERS[key] = factory


def create_energy_adapter(
    provider: str, hass: HomeAssistant, **kwargs: Any
) -> EnergyAdapter[Any]:
    """Create one explicitly supported adapter without external I/O."""
    try:
        factory = ENERGY_ADAPTERS[provider.strip().lower()]
    except KeyError as err:
        raise ValueError(f"unsupported energy adapter: {provider}") from err
    return factory(hass, **kwargs)


def create_provider(
    provider: str, hass: HomeAssistant, **kwargs: Any
) -> EnergyAdapter[Any]:
    """Compatibility alias matching the other adapter registries."""
    return create_energy_adapter(provider, hass, **kwargs)

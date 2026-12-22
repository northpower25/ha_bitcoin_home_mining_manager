"""Read-only Home Assistant energy-source adapters."""

from .base import (
    EnergyAdapter,
    EnergyAdapterError,
    EnergyAdapterListener,
    EnergyAdapterProtocolError,
    EnergyAdapterUnavailableError,
)
from .ha_entities import (
    EnergyEntityReading,
    EnergyReadingStatus,
    FixedTariffEnergyAdapter,
    HomeAssistantEntityEnergyAdapter,
)
from .price_parser import (
    EXPLICIT_PRICE_UNITS,
    ParsedEnergyPrice,
    PriceParseError,
    normalize_price_unit,
    parse_energy_price,
)
from .registry import (
    ENERGY_ADAPTERS,
    create_energy_adapter,
    create_provider,
    register_energy_adapter,
)

HAEntityEnergyAdapter = HomeAssistantEntityEnergyAdapter

__all__ = [
    "ENERGY_ADAPTERS",
    "EXPLICIT_PRICE_UNITS",
    "EnergyAdapter",
    "EnergyAdapterError",
    "EnergyAdapterListener",
    "EnergyAdapterProtocolError",
    "EnergyAdapterUnavailableError",
    "EnergyEntityReading",
    "EnergyReadingStatus",
    "FixedTariffEnergyAdapter",
    "HAEntityEnergyAdapter",
    "HomeAssistantEntityEnergyAdapter",
    "ParsedEnergyPrice",
    "PriceParseError",
    "create_energy_adapter",
    "create_provider",
    "normalize_price_unit",
    "parse_energy_price",
    "register_energy_adapter",
]

"""Immutable tariff profiles, prices, and resolution results."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from .energy_quality import EnergyQuality, TariffCoverage
from .measurement import DataQuality, as_utc, is_valid_decimal


class TariffType(StrEnum):
    """Supported tariff source types."""

    FIXED = "fixed"
    DYNAMIC_ENTITY = "dynamic_entity"
    DYNAMIC_INTERVALS = "dynamic_intervals"
    ISLAND_FIXED = "island_fixed"


def _price(value: Decimal | None, name: str) -> Decimal | None:
    if value is None:
        return None
    if not is_valid_decimal(value):
        raise ValueError(f"{name} must be finite")
    return Decimal(value)


@dataclass(frozen=True, slots=True)
class TariffProfile:
    """A reusable tariff configuration."""

    tariff_id: str
    name: str
    tariff_type: TariffType
    currency: str
    fixed_price_per_kwh: Decimal | None = None
    price_entity_id: str | None = None
    forecast_entity_id: str | None = None
    fallback_price_per_kwh: Decimal | None = None
    fallback_enabled: bool = False
    enabled: bool = True

    def __post_init__(self) -> None:
        """Validate a profile without guessing missing configuration."""
        if not self.tariff_id.strip() or not self.name.strip():
            raise ValueError("tariff_id and name must not be empty")
        if not self.currency.strip():
            raise ValueError("currency must not be empty")
        for name in ("fixed_price_per_kwh", "fallback_price_per_kwh"):
            object.__setattr__(self, name, _price(getattr(self, name), name))
        if self.tariff_type in {TariffType.FIXED, TariffType.ISLAND_FIXED}:
            if self.fixed_price_per_kwh is None:
                raise ValueError("fixed tariff requires fixed_price_per_kwh")
        elif self.price_entity_id is None:
            raise ValueError("dynamic tariff requires price_entity_id")
        if self.fallback_enabled and self.fallback_price_per_kwh is None:
            raise ValueError("enabled fallback requires fallback_price_per_kwh")


@dataclass(frozen=True, slots=True)
class TariffInterval:
    """A half-open interval with a single currency price per kWh."""

    start: datetime
    end: datetime
    price_per_kwh: Decimal
    currency: str
    is_forecast: bool = False

    def __post_init__(self) -> None:
        """Normalize time to UTC and validate the interval."""
        start = as_utc(self.start)
        end = as_utc(self.end)
        if end <= start:
            raise ValueError("end must be after start")
        if not self.currency.strip():
            raise ValueError("currency must not be empty")
        price = _price(self.price_per_kwh, "price_per_kwh")
        if price is None:
            raise ValueError("price_per_kwh must be present")
        object.__setattr__(self, "start", start)
        object.__setattr__(self, "end", end)
        object.__setattr__(self, "price_per_kwh", price)

    def contains(self, at: datetime) -> bool:
        """Return whether an aware instant is in this half-open interval."""
        instant = as_utc(at)
        return self.start <= instant < self.end


@dataclass(frozen=True, slots=True)
class TariffSnapshot:
    """Prices currently known for one tariff profile."""

    tariff_id: str
    intervals: tuple[TariffInterval, ...]
    observed_at: datetime
    quality: DataQuality = DataQuality.VALID
    coverage: TariffCoverage | None = None
    is_forecast: bool = False

    def __post_init__(self) -> None:
        """Canonicalize snapshot values."""
        if not self.tariff_id.strip():
            raise ValueError("tariff_id must not be empty")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))
        object.__setattr__(self, "intervals", tuple(self.intervals))


@dataclass(frozen=True, slots=True)
class EffectiveTariff:
    """The conservative tariff resolution for one miner and instant."""

    miner_id: str
    tariff_id: str | None
    price_per_kwh: Decimal | None
    currency: str | None
    resolution_source: str
    quality: DataQuality
    observed_at: datetime
    priority: int | None = None
    conflict_reason: str | None = None

    def __post_init__(self) -> None:
        """Normalize UTC time and monetary values."""
        if not self.miner_id.strip():
            raise ValueError("miner_id must not be empty")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))
        object.__setattr__(
            self, "price_per_kwh", _price(self.price_per_kwh, "price_per_kwh")
        )
        if self.price_per_kwh is None and self.quality is DataQuality.VALID:
            raise ValueError("a valid tariff requires a price")

    @property
    def energy_quality(self) -> EnergyQuality:
        """Return the compatible energy-specific quality."""
        if self.conflict_reason is not None:
            return EnergyQuality.CONFLICT
        return EnergyQuality.from_data_quality(self.quality)

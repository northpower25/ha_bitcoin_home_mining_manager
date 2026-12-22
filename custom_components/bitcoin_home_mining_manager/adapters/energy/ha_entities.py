"""Read-only Home Assistant entity state adapter."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from enum import StrEnum
from inspect import isawaitable
from typing import Any

from homeassistant.const import (
    ATTR_UNIT_OF_MEASUREMENT,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
)
from homeassistant.core import Event, HomeAssistant, State
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event

from ...models.measurement import DataQuality
from ...models.tariff import (
    TariffInterval,
    TariffProfile,
    TariffSnapshot,
    TariffType,
)
from .base import EnergyAdapter, EnergyAdapterListener
from .price_parser import ParsedEnergyPrice, PriceParseError, parse_energy_price


class EnergyReadingStatus(StrEnum):
    """Availability state retained separately from a numeric value."""

    VALID = "valid"
    STALE = "stale"
    UNKNOWN = "unknown"
    UNAVAILABLE = "unavailable"
    INVALID = "invalid"


@dataclass(frozen=True, slots=True)
class EnergyEntityReading:
    """One read-only Home Assistant energy entity observation."""

    entity_id: str
    status: EnergyReadingStatus
    observed_at: datetime
    value: Any | None = None
    currency: str | None = None
    unit: str | None = None
    source_unit: str | None = None
    detail: str | None = None
    state: State | None = None

    @property
    def price(self) -> Any | None:
        """Return the normalized numeric value, never conflating zero and missing."""
        return self.value

    @property
    def available(self) -> bool:
        """Return whether a numeric price was observed."""
        return self.status is EnergyReadingStatus.VALID and self.value is not None


SnapshotFactory = Callable[[EnergyEntityReading], Any]


class HomeAssistantEntityEnergyAdapter(EnergyAdapter[Any]):
    """Observe a configured Home Assistant price entity without writing it."""

    def __init__(
        self,
        hass: HomeAssistant,
        entity_id: str | TariffProfile,
        *,
        currency: str | None = None,
        tariff_id: str | None = None,
        max_data_age: int = 900,
        snapshot_factory: SnapshotFactory | None = None,
    ) -> None:
        """Initialize an entity-only read source."""
        self.hass = hass
        self.profile = entity_id if isinstance(entity_id, TariffProfile) else None
        source_entity_id = (
            self.profile.price_entity_id if self.profile is not None else entity_id
        )
        if not isinstance(source_entity_id, str):
            raise ValueError("dynamic tariff requires a price entity")
        self.entity_id = source_entity_id.strip()
        if not self.entity_id:
            raise ValueError("entity_id must not be empty")
        if max_data_age <= 0:
            raise ValueError("max_data_age must be positive")
        self.max_data_age = max_data_age
        configured_currency = currency or getattr(self.profile, "currency", "EUR")
        self.currency = configured_currency.strip().upper()
        self.tariff_id = tariff_id or getattr(self.profile, "tariff_id", None)
        self._snapshot_factory = snapshot_factory
        self._remove_state_listener: Callable[[], None] | None = None
        self._remove_registry_listener: Callable[[], None] | None = None
        self._listener: EnergyAdapterListener | None = None

    async def async_get_snapshot(self) -> Any:
        """Read and strictly normalize the configured entity's current state."""
        reading = self._read_state(self.hass.states.get(self.entity_id))
        if self._snapshot_factory is not None:
            return self._snapshot_factory(reading)
        if self.tariff_id is not None:
            return self._tariff_snapshot(reading)
        return reading

    async def async_start(self, listener: EnergyAdapterListener) -> None:
        """Attach state and registry listeners idempotently."""
        if self._remove_state_listener is not None:
            if self._listener is listener:
                return
            await self.async_close()
        self._listener = listener
        self._remove_state_listener = async_track_state_change_event(
            self.hass, (self.entity_id,), self._state_changed
        )
        self._remove_registry_listener = self.hass.bus.async_listen(
            er.EVENT_ENTITY_REGISTRY_UPDATED, self._registry_changed
        )

    async def async_close(self) -> None:
        """Detach every owned listener."""
        if self._remove_state_listener is not None:
            self._remove_state_listener()
            self._remove_state_listener = None
        if self._remove_registry_listener is not None:
            self._remove_registry_listener()
            self._remove_registry_listener = None
        self._listener = None

    def _read_state(self, state: State | None) -> EnergyEntityReading:
        now = datetime.now(UTC)
        if state is None:
            return EnergyEntityReading(self.entity_id, EnergyReadingStatus.UNKNOWN, now)
        observed_at = state.last_updated
        if observed_at.tzinfo is None or observed_at.utcoffset() is None:
            observed_at = observed_at.replace(tzinfo=UTC)
        if state.state == STATE_UNKNOWN:
            return EnergyEntityReading(
                self.entity_id,
                EnergyReadingStatus.UNKNOWN,
                observed_at.astimezone(UTC),
                currency=self.currency,
                state=state,
            )
        if state.state == STATE_UNAVAILABLE:
            return EnergyEntityReading(
                self.entity_id,
                EnergyReadingStatus.UNAVAILABLE,
                observed_at.astimezone(UTC),
                currency=self.currency,
                state=state,
            )
        if (
            self.profile is not None
            and self.profile.tariff_type is TariffType.DYNAMIC_INTERVALS
        ):
            try:
                intervals = self._intervals_from_state(state)
            except (KeyError, TypeError, ValueError, PriceParseError):
                return EnergyEntityReading(
                    self.entity_id,
                    EnergyReadingStatus.INVALID,
                    observed_at.astimezone(UTC),
                    currency=self.currency,
                    state=state,
                )
            status = (
                EnergyReadingStatus.STALE
                if datetime.now(UTC) - observed_at
                > timedelta(seconds=self.max_data_age)
                else EnergyReadingStatus.VALID
            )
            return EnergyEntityReading(
                entity_id=self.entity_id,
                status=status,
                observed_at=observed_at.astimezone(UTC),
                currency=self.currency,
                unit=f"{self.currency}/kWh",
                state=state,
                detail=str(len(intervals)),
            )
        try:
            parsed = parse_energy_price(
                state.state,
                state.attributes.get(ATTR_UNIT_OF_MEASUREMENT),
                self.currency,
            )
        except PriceParseError as err:
            return EnergyEntityReading(
                self.entity_id,
                EnergyReadingStatus.INVALID,
                observed_at.astimezone(UTC),
                currency=self.currency,
                source_unit=_source_unit(state),
                detail=type(err).__name__,
                state=state,
            )
        return self._valid_reading(parsed, observed_at, state)

    def _valid_reading(
        self, parsed: ParsedEnergyPrice, observed_at: datetime, state: State
    ) -> EnergyEntityReading:
        observed_at = observed_at.astimezone(UTC)
        status = (
            EnergyReadingStatus.STALE
            if datetime.now(UTC) - observed_at > timedelta(seconds=self.max_data_age)
            else EnergyReadingStatus.VALID
        )
        return EnergyEntityReading(
            entity_id=self.entity_id,
            status=status,
            observed_at=observed_at,
            value=parsed.value if status is EnergyReadingStatus.VALID else None,
            currency=parsed.currency,
            unit=parsed.unit,
            source_unit=parsed.source_unit,
            state=state,
        )

    def _tariff_snapshot(self, reading: EnergyEntityReading) -> TariffSnapshot:
        """Translate an observation to the shared tariff model."""
        quality = {
            EnergyReadingStatus.VALID: DataQuality.VALID,
            EnergyReadingStatus.STALE: DataQuality.STALE,
            EnergyReadingStatus.UNKNOWN: DataQuality.UNAVAILABLE,
            EnergyReadingStatus.UNAVAILABLE: DataQuality.UNAVAILABLE,
            EnergyReadingStatus.INVALID: DataQuality.INVALID,
        }[reading.status]
        intervals: tuple[TariffInterval, ...] = ()
        if (
            reading.status is EnergyReadingStatus.VALID
            and self.profile is not None
            and self.profile.tariff_type is TariffType.DYNAMIC_INTERVALS
        ):
            try:
                intervals = self._intervals_from_state(reading.state)
            except (KeyError, TypeError, ValueError, PriceParseError):
                quality = DataQuality.INVALID
        elif reading.status is EnergyReadingStatus.VALID:
            intervals = (
                TariffInterval(
                    start=reading.observed_at,
                    end=reading.observed_at + timedelta(seconds=self.max_data_age),
                    price_per_kwh=reading.value,
                    currency=self.currency,
                ),
            )
        return TariffSnapshot(
            tariff_id=self.tariff_id or self.entity_id,
            intervals=intervals,
            observed_at=reading.observed_at,
            quality=quality,
        )

    def _intervals_from_state(self, state: State | None) -> tuple[TariffInterval, ...]:
        """Normalize explicitly structured interval attributes."""
        if state is None:
            raise PriceParseError("interval state is missing")
        raw = (
            state.attributes.get("intervals")
            or state.attributes.get("prices")
            or state.attributes.get("forecast")
        )
        if not isinstance(raw, list) or not raw:
            raise PriceParseError("interval attribute must be a non-empty list")
        unit = state.attributes.get(ATTR_UNIT_OF_MEASUREMENT)
        result: list[TariffInterval] = []
        for item in raw:
            if not isinstance(item, dict):
                raise TypeError("each interval must be an object")
            start = self._parse_timestamp(
                item.get("start") or item.get("starts_at") or item.get("from")
            )
            end = self._parse_timestamp(
                item.get("end") or item.get("ends_at") or item.get("to")
            )
            parsed = parse_energy_price(
                item.get("price", item.get("value")), unit, self.currency
            )
            result.append(
                TariffInterval(
                    start=start,
                    end=end,
                    price_per_kwh=parsed.value,
                    currency=parsed.currency,
                    is_forecast=bool(item.get("is_forecast", True)),
                )
            )
        return tuple(result)

    @staticmethod
    def _parse_timestamp(value: object) -> datetime:
        if not isinstance(value, str) or not value.strip():
            raise ValueError("interval timestamp is required")
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None or parsed.utcoffset() is None:
            raise ValueError("interval timestamp must be timezone-aware")
        return parsed.astimezone(UTC)

    async def _state_changed(self, event: Event) -> None:
        """Request a refresh for the watched entity's state event."""
        new_state: State | None = event.data.get("new_state")
        if new_state is None or new_state.entity_id == self.entity_id:
            await self._notify()

    async def _registry_changed(self, event: Event) -> None:
        """Request a refresh if the configured entity's registry entry changed."""
        data = event.data
        entity_id = data.get("entity_id")
        changes = data.get("changes")
        renamed = (
            changes.get("entity_id")
            if isinstance(changes, dict) and isinstance(changes.get("entity_id"), dict)
            else None
        )
        if (
            isinstance(renamed, dict)
            and renamed.get("old_value") == self.entity_id
            and isinstance(renamed.get("new_value"), str)
        ):
            self._remove_state_listener()
            self.entity_id = renamed["new_value"]
            self._remove_state_listener = async_track_state_change_event(
                self.hass, (self.entity_id,), self._state_changed
            )
            await self._notify()
        elif entity_id == self.entity_id:
            await self._notify()

    async def _notify(self) -> None:
        listener = self._listener
        if listener is None:
            return
        result = listener()
        if isawaitable(result):
            await result


def _source_unit(state: State) -> str | None:
    unit = state.attributes.get(ATTR_UNIT_OF_MEASUREMENT)
    return unit if isinstance(unit, str) else None


HAEntityEnergyAdapter = HomeAssistantEntityEnergyAdapter


class FixedTariffEnergyAdapter(EnergyAdapter[TariffSnapshot]):
    """Expose one configured fixed tariff without source listeners."""

    def __init__(self, profile: TariffProfile) -> None:
        """Initialize a fixed tariff-only read source."""
        if profile.tariff_type not in {
            TariffType.FIXED,
            TariffType.ISLAND_FIXED,
        }:
            raise ValueError("fixed adapter requires a fixed tariff")
        self.profile = profile

    async def async_get_snapshot(self) -> TariffSnapshot:
        """Return the explicitly configured price as a current snapshot."""
        now = datetime.now(UTC)
        return TariffSnapshot(
            tariff_id=self.profile.tariff_id,
            intervals=(
                TariffInterval(
                    start=now - timedelta(microseconds=1),
                    end=now + timedelta(days=3650),
                    price_per_kwh=self.profile.fixed_price_per_kwh,
                    currency=self.profile.currency,
                ),
            ),
            observed_at=now,
        )

    async def async_start(self, listener: EnergyAdapterListener) -> None:
        """Fixed prices have no external events."""

    async def async_close(self) -> None:
        """Release no resources."""

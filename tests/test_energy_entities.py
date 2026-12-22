"""Offline tests for read-only Home Assistant energy observations."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from homeassistant.const import ATTR_UNIT_OF_MEASUREMENT, STATE_UNAVAILABLE

from custom_components.bitcoin_home_mining_manager.adapters.energy import (
    EnergyEntityReading,
    EnergyReadingStatus,
    HomeAssistantEntityEnergyAdapter,
    PriceParseError,
    parse_energy_price,
)
from custom_components.bitcoin_home_mining_manager.models import (
    DataQuality,
    TariffProfile,
    TariffSnapshot,
    TariffType,
)


@pytest.mark.parametrize(
    ("value", "unit", "expected"),
    [
        ("0.27", "EUR/kWh", Decimal("0.27")),
        ("27", "ct/kWh", Decimal("0.27")),
        ("270", "EUR/MWh", Decimal("0.270")),
        (
            "0.1234567890123456789",
            "EUR/kWh",
            Decimal("0.1234567890123456789"),
        ),
    ],
)
def test_parse_energy_price_normalizes_exact_decimal(
    value: str, unit: str, expected: Decimal
) -> None:
    parsed = parse_energy_price(value, unit, "EUR")

    assert parsed.value == expected
    assert parsed.unit == "EUR/kWh"


@pytest.mark.parametrize("value", ["NaN", "Infinity", "", None, True])
def test_parse_energy_price_rejects_non_finite_or_non_numeric(value: object) -> None:
    with pytest.raises(PriceParseError):
        parse_energy_price(value, "EUR/kWh")


@pytest.mark.parametrize("unit", [None, "", "EUR", "EUR/Wh", "USD/kWh", "ct/MWh"])
def test_parse_energy_price_rejects_guessed_units(unit: object) -> None:
    with pytest.raises(PriceParseError):
        parse_energy_price("0.20", unit, "EUR")


async def test_entity_adapter_distinguishes_unknown_and_unavailable(hass) -> None:
    adapter = HomeAssistantEntityEnergyAdapter(hass, "sensor.energy_price")

    assert (await adapter.async_get_snapshot()).status is EnergyReadingStatus.UNKNOWN

    hass.states.async_set(
        adapter.entity_id,
        STATE_UNAVAILABLE,
        {ATTR_UNIT_OF_MEASUREMENT: "EUR/kWh"},
    )
    unavailable = await adapter.async_get_snapshot()

    assert unavailable.status is EnergyReadingStatus.UNAVAILABLE
    assert unavailable.value is None


async def test_entity_adapter_preserves_zero_and_reports_invalid_unit(hass) -> None:
    adapter = HomeAssistantEntityEnergyAdapter(hass, "sensor.energy_price")
    hass.states.async_set(adapter.entity_id, "0", {ATTR_UNIT_OF_MEASUREMENT: "EUR/kWh"})

    zero = await adapter.async_get_snapshot()
    assert isinstance(zero, EnergyEntityReading)
    assert zero.status is EnergyReadingStatus.VALID
    assert zero.value == Decimal(0)

    hass.states.async_set(
        adapter.entity_id, "0.20", {ATTR_UNIT_OF_MEASUREMENT: "per kWh"}
    )
    invalid = await adapter.async_get_snapshot()

    assert invalid.status is EnergyReadingStatus.INVALID
    assert invalid.value is None


async def test_entity_adapter_can_translate_profile_to_tariff_snapshot(hass) -> None:
    profile = TariffProfile(
        tariff_id="dynamic-eur",
        name="Dynamic EUR",
        tariff_type=TariffType.DYNAMIC_ENTITY,
        currency="EUR",
        price_entity_id="sensor.energy_price",
    )
    hass.states.async_set(
        profile.price_entity_id,
        "27",
        {ATTR_UNIT_OF_MEASUREMENT: "ct/kWh"},
    )
    adapter = HomeAssistantEntityEnergyAdapter(hass, profile, max_data_age=300)

    snapshot = await adapter.async_get_snapshot()

    assert isinstance(snapshot, TariffSnapshot)
    assert snapshot.tariff_id == profile.tariff_id
    assert snapshot.quality is DataQuality.VALID
    assert len(snapshot.intervals) == 1
    assert snapshot.intervals[0].price_per_kwh == Decimal("0.27")


async def test_entity_adapter_parses_explicit_interval_attributes(hass) -> None:
    start = datetime.now(UTC).replace(minute=0, second=0, microsecond=0)
    profile = TariffProfile(
        tariff_id="interval-eur",
        name="Intervals",
        tariff_type=TariffType.DYNAMIC_INTERVALS,
        currency="EUR",
        price_entity_id="sensor.energy_intervals",
    )
    hass.states.async_set(
        profile.price_entity_id,
        "ready",
        {
            ATTR_UNIT_OF_MEASUREMENT: "EUR/kWh",
            "intervals": [
                {
                    "start": start.isoformat(),
                    "end": (start + timedelta(hours=1)).isoformat(),
                    "price": "27",
                    "is_forecast": False,
                }
            ],
        },
    )

    snapshot = await HomeAssistantEntityEnergyAdapter(
        hass, profile
    ).async_get_snapshot()

    assert snapshot.quality is DataQuality.VALID
    assert snapshot.intervals[0].price_per_kwh == Decimal(27)
    assert snapshot.intervals[0].is_forecast is False

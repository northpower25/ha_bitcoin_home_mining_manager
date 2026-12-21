"""Strict Decimal parser for explicitly supported energy price units."""

import re
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation

_PRICE_PATTERN = re.compile(
    r"^(?P<prefix>[A-Za-z]{3}|ct)\s*/\s*"
    r"(?P<energy>kWh|MWh)$",
    re.IGNORECASE,
)
EXPLICIT_PRICE_UNITS = ("EUR/kWh", "ct/kWh", "EUR/MWh")


class PriceParseError(ValueError):
    """A price cannot be normalized without guessing."""


@dataclass(frozen=True, slots=True)
class ParsedEnergyPrice:
    """One price normalized to the configured currency per kWh."""

    value: Decimal
    currency: str
    unit: str
    source_unit: str


def normalize_price_unit(unit: object, currency: str = "EUR") -> tuple[Decimal, str]:
    """Return multiplier and canonical explicit price unit."""
    if not isinstance(unit, str) or not unit.strip():
        raise PriceParseError("energy price unit is required")
    normalized_currency = _currency(currency)
    compact = unit.strip().replace(" ", "")
    match = _PRICE_PATTERN.fullmatch(compact)
    if match is None:
        raise PriceParseError(f"unsupported energy price unit: {unit}")

    prefix = match.group("prefix")
    energy = match.group("energy").lower()
    source_currency = normalized_currency
    if prefix.lower() == "ct":
        if energy != "kwh":
            raise PriceParseError("cent prices must be expressed per kWh")
        multiplier = Decimal("0.01")
    else:
        source_currency = prefix.upper()
        if source_currency != normalized_currency:
            raise PriceParseError(
                f"energy price currency {source_currency} does not match "
                f"{normalized_currency}"
            )
        multiplier = Decimal(1)

    if energy == "mwh":
        multiplier /= Decimal(1000)
    return multiplier, f"{normalized_currency}/kWh"


def parse_energy_price(
    value: object, unit: object, currency: str = "EUR"
) -> ParsedEnergyPrice:
    """Parse a finite price and normalize supported units to currency/kWh."""
    if isinstance(value, bool) or value is None:
        raise PriceParseError("energy price must be numeric")
    try:
        number = Decimal(str(value).strip())
    except (InvalidOperation, AttributeError, TypeError, ValueError) as err:
        raise PriceParseError("energy price must be numeric") from err
    if not number.is_finite():
        raise PriceParseError("energy price must be finite")
    multiplier, canonical_unit = normalize_price_unit(unit, currency)
    return ParsedEnergyPrice(
        value=number * multiplier,
        currency=_currency(currency),
        unit=canonical_unit,
        source_unit=str(unit).strip(),
    )


def _currency(value: str) -> str:
    """Validate and normalize an ISO-style currency code."""
    currency = str(value).strip().upper()
    if len(currency) != 3 or not currency.isalpha():
        raise PriceParseError("currency must be a three-letter code")
    return currency

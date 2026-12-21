"""Tests for deterministic pure tariff resolution."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from custom_components.bitcoin_home_mining_manager.models import (
    AssignmentScope,
    DataQuality,
    TariffAssignment,
    TariffInterval,
    TariffProfile,
    TariffSnapshot,
    TariffType,
)
from custom_components.bitcoin_home_mining_manager.services.tariff_resolution import (
    resolve_effective_tariff,
)

NOW = datetime(2026, 1, 1, 12, tzinfo=UTC)


def _profile(tariff_id: str, price: Decimal) -> TariffProfile:
    return TariffProfile(
        tariff_id=tariff_id,
        name=tariff_id,
        tariff_type=TariffType.FIXED,
        currency="EUR",
        fixed_price_per_kwh=price,
    )


def test_resolution_prefers_miner_then_group_then_site_then_global() -> None:
    profiles = [_profile("global", Decimal("0.20"))]
    profiles.extend(
        [_profile("site", Decimal("0.18")), _profile("miner", Decimal("0.16"))]
    )
    assignments = (
        TariffAssignment("global", "global", AssignmentScope.GLOBAL, ""),
        TariffAssignment("site", "site", AssignmentScope.SITE, "house"),
        TariffAssignment(
            "miner", "miner", AssignmentScope.MINER, "miner-1", priority=10
        ),
    )

    result = resolve_effective_tariff(
        "miner-1", "house", ("mining",), profiles, assignments, NOW
    )

    assert result.tariff_id == "miner"
    assert result.price_per_kwh == Decimal("0.16")
    assert result.resolution_source == "miner"


def test_equal_priority_group_conflict_does_not_select_input_order() -> None:
    result = resolve_effective_tariff(
        "miner-1",
        "house",
        ("a", "b"),
        (_profile("one", Decimal("0.20")), _profile("two", Decimal("0.10"))),
        (
            TariffAssignment("a", "one", AssignmentScope.GROUP, "a", priority=2),
            TariffAssignment("b", "two", AssignmentScope.GROUP, "b", priority=2),
        ),
        NOW,
    )

    assert result.tariff_id is None
    assert result.price_per_kwh is None
    assert result.quality is DataQuality.INVALID
    assert result.conflict_reason is not None


def test_expired_assignment_is_ignored_and_fallback_is_explicit() -> None:
    dynamic = TariffProfile(
        tariff_id="dynamic",
        name="Dynamic",
        tariff_type=TariffType.DYNAMIC_INTERVALS,
        currency="EUR",
        price_entity_id="sensor.price",
        fallback_price_per_kwh=Decimal("0.30"),
        fallback_enabled=True,
    )
    expired = TariffAssignment(
        "old",
        "dynamic",
        AssignmentScope.GLOBAL,
        "",
        valid_from=NOW - timedelta(days=2),
        valid_until=NOW - timedelta(days=1),
    )

    absent = resolve_effective_tariff("miner-1", None, (), (dynamic,), (expired,), NOW)
    fallback = resolve_effective_tariff(
        "miner-1",
        None,
        (),
        (dynamic,),
        (TariffAssignment("new", "dynamic", AssignmentScope.GLOBAL, ""),),
        NOW,
    )

    assert absent.quality is DataQuality.UNAVAILABLE
    assert fallback.price_per_kwh == Decimal("0.30")
    assert fallback.quality is DataQuality.ESTIMATED
    assert fallback.resolution_source == "global:fallback"


def test_dynamic_snapshot_requires_matching_interval_and_currency() -> None:
    dynamic = TariffProfile(
        tariff_id="dynamic",
        name="Dynamic",
        tariff_type=TariffType.DYNAMIC_ENTITY,
        currency="EUR",
        price_entity_id="sensor.price",
    )
    snapshot = TariffSnapshot(
        tariff_id="dynamic",
        intervals=(
            TariffInterval(
                NOW - timedelta(minutes=30),
                NOW + timedelta(minutes=30),
                Decimal("0.24"),
                "EUR",
            ),
        ),
        observed_at=NOW,
    )

    result = resolve_effective_tariff(
        "miner-1",
        None,
        (),
        (dynamic,),
        (TariffAssignment("global", "dynamic", AssignmentScope.GLOBAL, ""),),
        NOW,
        (snapshot,),
    )

    assert result.price_per_kwh == Decimal("0.24")
    assert result.quality is DataQuality.VALID

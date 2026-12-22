"""Pure deterministic tariff assignment resolution."""

from collections.abc import Iterable, Mapping
from datetime import datetime

from ..models import (
    AssignmentScope,
    DataQuality,
    EffectiveTariff,
    TariffAssignment,
    TariffProfile,
    TariffSnapshot,
)
from ..models.measurement import as_utc
from .tariff_intervals import interval_at


def resolve_effective_tariff(
    miner_id: str,
    site_id: str | None,
    group_ids: Iterable[str],
    profiles: Iterable[TariffProfile] | Mapping[str, TariffProfile],
    assignments: Iterable[TariffAssignment],
    at: datetime,
    snapshots: Iterable[TariffSnapshot] | Mapping[str, TariffSnapshot] = (),
) -> EffectiveTariff:
    """Resolve one miner tariff without depending on input ordering."""
    instant = as_utc(at)
    profile_map = _profile_map(profiles)
    snapshot_map = _snapshot_map(snapshots)
    applicable: dict[AssignmentScope, list[TariffAssignment]] = {
        scope: [] for scope in AssignmentScope
    }
    groups = frozenset(group_ids)
    for assignment in assignments:
        if not assignment.is_active(instant):
            continue
        target_matches = (
            assignment.scope is AssignmentScope.GLOBAL
            or (
                assignment.scope is AssignmentScope.MINER
                and assignment.target_id == miner_id
            )
            or (
                assignment.scope is AssignmentScope.SITE
                and assignment.target_id == site_id
            )
            or (
                assignment.scope is AssignmentScope.GROUP
                and assignment.target_id in groups
            )
        )
        if target_matches:
            applicable[assignment.scope].append(assignment)

    for scope in (
        AssignmentScope.MINER,
        AssignmentScope.GROUP,
        AssignmentScope.SITE,
        AssignmentScope.GLOBAL,
    ):
        candidates = applicable[scope]
        if not candidates:
            continue
        highest_priority = max(item.priority for item in candidates)
        winners = [item for item in candidates if item.priority == highest_priority]
        winning_tariffs = sorted({item.tariff_id for item in winners})
        if len(winning_tariffs) != 1:
            return EffectiveTariff(
                miner_id=miner_id,
                tariff_id=None,
                price_per_kwh=None,
                currency=None,
                resolution_source=scope.value,
                quality=DataQuality.INVALID,
                observed_at=instant,
                priority=highest_priority,
                conflict_reason=(
                    f"ambiguous {scope.value} assignments: {', '.join(winning_tariffs)}"
                ),
            )
        assignment = min(
            (item for item in winners if item.tariff_id == winning_tariffs[0]),
            key=lambda item: item.assignment_id,
        )
        profile = profile_map.get(assignment.tariff_id)
        if profile is None or not profile.enabled:
            return EffectiveTariff(
                miner_id=miner_id,
                tariff_id=assignment.tariff_id,
                price_per_kwh=None,
                currency=None,
                resolution_source=scope.value,
                quality=DataQuality.UNAVAILABLE,
                observed_at=instant,
                priority=highest_priority,
                conflict_reason="assigned tariff is missing or disabled",
            )
        return _effective(
            miner_id,
            profile,
            snapshot_map.get(profile.tariff_id),
            scope.value,
            instant,
            highest_priority,
        )

    return EffectiveTariff(
        miner_id=miner_id,
        tariff_id=None,
        price_per_kwh=None,
        currency=None,
        resolution_source="none",
        quality=DataQuality.UNAVAILABLE,
        observed_at=instant,
    )


def resolve_tariff(
    miner_id: str,
    *,
    site_id: str | None = None,
    group_ids: Iterable[str] = (),
    profiles: Iterable[TariffProfile] | Mapping[str, TariffProfile],
    assignments: Iterable[TariffAssignment],
    at: datetime,
    snapshots: Iterable[TariffSnapshot] | Mapping[str, TariffSnapshot] = (),
) -> EffectiveTariff:
    """Compatibility wrapper with keyword-only optional context."""
    return resolve_effective_tariff(
        miner_id,
        site_id,
        group_ids,
        profiles,
        assignments,
        at,
        snapshots,
    )


def _profile_map(
    profiles: Iterable[TariffProfile] | Mapping[str, TariffProfile],
) -> dict[str, TariffProfile]:
    if isinstance(profiles, Mapping):
        return dict(profiles)
    return {profile.tariff_id: profile for profile in profiles}


def _snapshot_map(
    snapshots: Iterable[TariffSnapshot] | Mapping[str, TariffSnapshot],
) -> dict[str, TariffSnapshot]:
    if isinstance(snapshots, Mapping):
        return dict(snapshots)
    return {snapshot.tariff_id: snapshot for snapshot in snapshots}


def _effective(
    miner_id: str,
    profile: TariffProfile,
    snapshot: TariffSnapshot | None,
    source: str,
    instant: datetime,
    priority: int,
) -> EffectiveTariff:
    if profile.fixed_price_per_kwh is not None and profile.tariff_type.value in {
        "fixed",
        "island_fixed",
    }:
        return EffectiveTariff(
            miner_id=miner_id,
            tariff_id=profile.tariff_id,
            price_per_kwh=profile.fixed_price_per_kwh,
            currency=profile.currency,
            resolution_source=source,
            quality=DataQuality.VALID,
            observed_at=instant,
            priority=priority,
        )

    interval = interval_at(snapshot.intervals if snapshot else (), instant)
    if (
        interval is not None
        and interval.currency == profile.currency
        and snapshot is not None
        and snapshot.quality is DataQuality.VALID
    ):
        return EffectiveTariff(
            miner_id=miner_id,
            tariff_id=profile.tariff_id,
            price_per_kwh=interval.price_per_kwh,
            currency=profile.currency,
            resolution_source=source,
            quality=DataQuality.VALID,
            observed_at=instant,
            priority=priority,
        )
    if profile.fallback_enabled:
        return EffectiveTariff(
            miner_id=miner_id,
            tariff_id=profile.tariff_id,
            price_per_kwh=profile.fallback_price_per_kwh,
            currency=profile.currency,
            resolution_source=f"{source}:fallback",
            quality=DataQuality.ESTIMATED,
            observed_at=instant,
            priority=priority,
        )
    return EffectiveTariff(
        miner_id=miner_id,
        tariff_id=profile.tariff_id,
        price_per_kwh=None,
        currency=profile.currency,
        resolution_source=source,
        quality=DataQuality.UNAVAILABLE,
        observed_at=instant,
        priority=priority,
    )

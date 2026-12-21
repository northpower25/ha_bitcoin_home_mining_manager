"""Deterministic primary meter selection."""

from collections.abc import Iterable

from ..models import MinerEnergyAssignment


def select_energy_meter(
    miner_id: str,
    assignments: Iterable[MinerEnergyAssignment],
) -> MinerEnergyAssignment | None:
    """Choose one enabled source by class, explicit priority, then stable ID."""
    candidates = sorted(
        (
            assignment
            for assignment in assignments
            if assignment.enabled and assignment.miner_id == miner_id
        ),
        key=lambda assignment: assignment.selection_priority,
    )
    return candidates[0] if candidates else None


select_meter = select_energy_meter

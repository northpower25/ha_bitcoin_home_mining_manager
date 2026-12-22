"""Pure planning logic for the native guided setup."""

from __future__ import annotations

from dataclasses import replace
from datetime import UTC, datetime
from uuid import uuid4

from ..const import (
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_POOL_ACCOUNT,
)
from ..models.setup_plan import (
    SETUP_PLAN_SCHEMA_VERSION,
    SetupCompletionStatus,
    SetupModule,
    SetupPlan,
    SetupPlanStep,
    SetupStepStatus,
)
from .setup_dependencies import required_provider_types, step_dependencies
from .setup_inventory import InventoryEntry, entries_for_provider

TERMINAL_STATUSES = (
    SetupStepStatus.COMPLETED,
    SetupStepStatus.REUSED,
    SetupStepStatus.SKIPPED,
)


def create_setup_plan(
    selected_modules: tuple[SetupModule, ...],
    inventory: tuple[InventoryEntry, ...],
    *,
    now: datetime | None = None,
) -> SetupPlan:
    """Build one deterministic plan from module choices and entry inventory."""
    if not selected_modules:
        raise ValueError("at least one setup module is required")
    timestamp = now or datetime.now(UTC)
    steps: list[SetupPlanStep] = []
    for provider_type in required_provider_types(selected_modules):
        entries = entries_for_provider(inventory, provider_type)
        reusable = tuple(entry for entry in entries if entry.reusable)
        if len(reusable) == 1:
            entry = reusable[0]
            step = SetupPlanStep(
                provider_type,
                provider_type,
                "reuse_existing",
                target_identity=entry.stable_identity,
                dependencies=step_dependencies(provider_type),
                status=SetupStepStatus.REUSED,
                completed_entry_id=entry.entry_id,
                candidate_entry_ids=(entry.entry_id,),
            )
        elif len(reusable) > 1:
            step = SetupPlanStep(
                provider_type,
                provider_type,
                "select_existing",
                dependencies=step_dependencies(provider_type),
                candidate_entry_ids=tuple(entry.entry_id for entry in reusable),
            )
        elif entries:
            step = SetupPlanStep(
                provider_type,
                provider_type,
                "review_existing",
                dependencies=step_dependencies(provider_type),
                status=SetupStepStatus.BLOCKED,
                error_code="existing_entry_unavailable",
                candidate_entry_ids=tuple(entry.entry_id for entry in entries),
            )
        else:
            action = "assign" if provider_type == "workers" else "configure"
            step = SetupPlanStep(
                provider_type,
                provider_type,
                action,
                dependencies=step_dependencies(provider_type),
            )
        steps.append(step)
    return _refresh_plan(
        SetupPlan(
            plan_id=uuid4().hex,
            schema_version=SETUP_PLAN_SCHEMA_VERSION,
            created_at=timestamp,
            updated_at=timestamp,
            selected_modules=tuple(dict.fromkeys(selected_modules)),
            steps=tuple(steps),
            current_step_id=None,
            completion_status=SetupCompletionStatus.PENDING,
        ),
        now=timestamp,
    )


def reconcile_setup_plan(
    plan: SetupPlan,
    inventory: tuple[InventoryEntry, ...],
    *,
    now: datetime | None = None,
) -> SetupPlan:
    """Reconstruct progress from durable entries after a flow interruption."""
    known_ids = {entry.entry_id for entry in inventory}
    inventory_by_id = {entry.entry_id: entry for entry in inventory}
    changed: list[SetupPlanStep] = []
    reusable_by_provider = {
        provider: entries_for_provider(inventory, provider)
        for provider in _provider_types(plan)
    }
    for step in plan.steps:
        status = step.status
        entry_id = step.completed_entry_id
        error_code = step.error_code
        if entry_id is not None and entry_id not in known_ids:
            status = SetupStepStatus.BLOCKED
            error_code = "completed_entry_missing"
        elif entry_id is not None and not inventory_by_id[entry_id].reusable:
            status = SetupStepStatus.BLOCKED
            error_code = "completed_entry_unavailable"
        elif status in TERMINAL_STATUSES:
            changed.append(step)
            continue
        elif status in (
            SetupStepStatus.PENDING,
            SetupStepStatus.IN_PROGRESS,
            SetupStepStatus.BLOCKED,
            SetupStepStatus.FAILED,
        ):
            eligible = tuple(
                item
                for item in reusable_by_provider[step.provider_type]
                if item.reusable and item.entry_id not in step.baseline_entry_ids
            )
            unavailable = tuple(
                item
                for item in reusable_by_provider[step.provider_type]
                if not item.reusable and item.entry_id not in step.baseline_entry_ids
            )
            if unavailable:
                status = SetupStepStatus.BLOCKED
                step = replace(
                    step,
                    action="review_existing",
                    candidate_entry_ids=tuple(item.entry_id for item in unavailable),
                )
                entry_id = unavailable[0].entry_id
                error_code = "completed_entry_unavailable"
            elif len(eligible) == 1 and step.action != "select_existing":
                selected = eligible[0]
                status = SetupStepStatus.REUSED
                entry_id = selected.entry_id
                error_code = None
            elif len(eligible) > 1:
                status = SetupStepStatus.PENDING
                step = replace(
                    step,
                    action="select_existing",
                    candidate_entry_ids=tuple(item.entry_id for item in eligible),
                )
                entry_id = None
                error_code = None
            elif step.action == "select_existing":
                status = SetupStepStatus.PENDING
                if len(eligible) == 1:
                    selected = eligible[0]
                    status = SetupStepStatus.REUSED
                    entry_id = selected.entry_id
                    error_code = None
                    step = replace(
                        step,
                        action="reuse_existing",
                        candidate_entry_ids=(selected.entry_id,),
                    )
                elif eligible:
                    step = replace(
                        step,
                        candidate_entry_ids=tuple(item.entry_id for item in eligible),
                    )
                else:
                    step = replace(
                        step,
                        action="configure",
                        candidate_entry_ids=(),
                    )
                    entry_id = None
                    error_code = None
            elif status is SetupStepStatus.IN_PROGRESS:
                status = SetupStepStatus.PENDING
                error_code = None
            elif status in (SetupStepStatus.BLOCKED, SetupStepStatus.FAILED):
                if reusable_by_provider[step.provider_type]:
                    status = SetupStepStatus.BLOCKED
                    error_code = "existing_entry_unavailable"
                else:
                    status = SetupStepStatus.PENDING
                    step = replace(step, action="configure")
                    error_code = None
        changed.append(
            replace(
                step,
                status=status,
                error_code=error_code,
                completed_entry_id=entry_id,
            )
        )
    reconciled = replace(plan, steps=tuple(changed))
    return _refresh_plan(reconciled, now=now)


def select_existing_entry(
    plan: SetupPlan, step_id: str, entry_id: str, *, now: datetime | None = None
) -> SetupPlan:
    """Mark one explicitly selected entry as reused."""
    steps = tuple(
        replace(
            step,
            action="reuse_existing",
            status=SetupStepStatus.REUSED,
            completed_entry_id=entry_id,
            error_code=None,
            candidate_entry_ids=(entry_id,),
        )
        if step.step_id == step_id and entry_id in step.candidate_entry_ids
        else step
        for step in plan.steps
    )
    return _refresh_plan(replace(plan, steps=steps), now=now)


def mark_step_in_progress(
    plan: SetupPlan, step_id: str, *, now: datetime | None = None
) -> SetupPlan:
    """Transition one ready step to the active one-entry flow."""
    steps = tuple(
        replace(
            step,
            status=SetupStepStatus.IN_PROGRESS,
            error_code=None,
        )
        if step.step_id == step_id and step.status is SetupStepStatus.PENDING
        else step
        for step in plan.steps
    )
    return _refresh_plan(replace(plan, steps=steps), now=now)


def mark_step_completed(
    plan: SetupPlan,
    step_id: str,
    *,
    entry_id: str | None = None,
    now: datetime | None = None,
) -> SetupPlan:
    """Mark one completed non-entry action or provider flow."""
    steps = tuple(
        replace(
            step,
            status=SetupStepStatus.COMPLETED,
            completed_entry_id=entry_id or step.completed_entry_id,
            error_code=None,
        )
        if step.step_id == step_id
        else step
        for step in plan.steps
    )
    return _refresh_plan(replace(plan, steps=steps), now=now)


def mark_step_skipped(
    plan: SetupPlan, step_id: str, *, now: datetime | None = None
) -> SetupPlan:
    """Mark an explicitly declined optional action as complete."""
    steps = tuple(
        replace(step, status=SetupStepStatus.SKIPPED, error_code=None)
        if step.step_id == step_id
        else step
        for step in plan.steps
    )
    return _refresh_plan(replace(plan, steps=steps), now=now)


def add_miner_step(
    plan: SetupPlan,
    inventory: tuple[InventoryEntry, ...],
    *,
    now: datetime | None = None,
) -> SetupPlan:
    """Append one explicit additional-miner action without duplicating identities."""
    ordinal = 1 + sum(step.provider_type == ENTRY_TYPE_MINER for step in plan.steps)
    step = SetupPlanStep(
        step_id=f"{ENTRY_TYPE_MINER}-{ordinal}",
        provider_type=ENTRY_TYPE_MINER,
        action="configure",
        baseline_entry_ids=tuple(
            entry.entry_id
            for entry in entries_for_provider(inventory, ENTRY_TYPE_MINER)
        ),
    )
    return _refresh_plan(replace(plan, steps=(*plan.steps, step)), now=now)


def complete_setup_plan(plan: SetupPlan, *, now: datetime | None = None) -> SetupPlan:
    """Finalize only when every plan step is terminal."""
    if any(step.status not in TERMINAL_STATUSES for step in plan.steps):
        raise ValueError("setup plan has incomplete steps")
    return _refresh_plan(
        replace(plan, completion_status=SetupCompletionStatus.COMPLETED),
        now=now,
    )


def next_step(plan: SetupPlan) -> SetupPlanStep | None:
    """Return the first pending or blocked step in deterministic order."""
    return next(
        (step for step in plan.steps if step.status not in TERMINAL_STATUSES),
        None,
    )


def _refresh_plan(plan: SetupPlan, *, now: datetime | None = None) -> SetupPlan:
    timestamp = now or datetime.now(UTC)
    step = next_step(plan)
    statuses = {item.status for item in plan.steps}
    if all(item.status in TERMINAL_STATUSES for item in plan.steps):
        completion = SetupCompletionStatus.COMPLETED
    elif SetupStepStatus.FAILED in statuses or SetupStepStatus.BLOCKED in statuses:
        completion = SetupCompletionStatus.PARTIAL
    elif SetupStepStatus.IN_PROGRESS in statuses:
        completion = SetupCompletionStatus.IN_PROGRESS
    elif any(item.status in TERMINAL_STATUSES for item in plan.steps):
        completion = SetupCompletionStatus.PARTIAL
    else:
        completion = SetupCompletionStatus.PENDING
    return replace(
        plan,
        updated_at=timestamp,
        current_step_id=step.step_id if step else None,
        completion_status=completion,
    )


def _provider_types(plan: SetupPlan) -> tuple[str, ...]:
    return tuple(
        dict.fromkeys(
            provider
            for provider in (
                ENTRY_TYPE_MEMPOOL,
                ENTRY_TYPE_MINER,
                ENTRY_TYPE_POOL_ACCOUNT,
                "workers",
                ENTRY_TYPE_ENERGY,
            )
            if any(step.provider_type == provider for step in plan.steps)
        )
    )

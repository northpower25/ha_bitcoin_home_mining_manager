"""Guided setup plan and dependency tests."""

from datetime import UTC, datetime

import pytest

from custom_components.bitcoin_home_mining_manager.const import (
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_POOL_ACCOUNT,
)
from custom_components.bitcoin_home_mining_manager.models.setup_plan import (
    SetupCompletionStatus,
    SetupModule,
    SetupPlan,
    SetupStepStatus,
)
from custom_components.bitcoin_home_mining_manager.services.setup_dependencies import (
    required_provider_types,
)
from custom_components.bitcoin_home_mining_manager.services.setup_inventory import (
    InventoryEntry,
    InventoryStatus,
)
from custom_components.bitcoin_home_mining_manager.services.setup_planner import (
    add_miner_step,
    create_setup_plan,
    mark_step_in_progress,
    next_step,
    reconcile_setup_plan,
    select_existing_entry,
)

NOW = datetime(2026, 1, 2, 3, 4, tzinfo=UTC)


def inventory_entry(
    provider_type: str,
    entry_id: str,
    *,
    loaded: bool = True,
) -> InventoryEntry:
    """Build one synthetic inventory entry."""
    return InventoryEntry(
        entry_id=entry_id,
        provider_type=provider_type,
        stable_identity=f"{provider_type}:{entry_id}",
        display_name=f"{provider_type} {entry_id}",
        status=InventoryStatus.LOADED if loaded else InventoryStatus.ERROR,
        capabilities=(),
        dependencies=(),
    )


def test_dependencies_are_resolved_in_setup_order() -> None:
    assert required_provider_types((SetupModule.WORKERS, SetupModule.ENERGY)) == (
        ENTRY_TYPE_MEMPOOL,
        ENTRY_TYPE_MINER,
        ENTRY_TYPE_POOL_ACCOUNT,
        "workers",
        ENTRY_TYPE_ENERGY,
    )


def test_pool_only_setup_reuses_unique_loaded_mempool() -> None:
    source = inventory_entry(ENTRY_TYPE_MEMPOOL, "source")

    plan = create_setup_plan((SetupModule.POOL_ACCOUNT,), (source,), now=NOW)

    assert [step.provider_type for step in plan.steps] == [
        ENTRY_TYPE_MEMPOOL,
        ENTRY_TYPE_POOL_ACCOUNT,
    ]
    assert plan.steps[0].status is SetupStepStatus.REUSED
    assert plan.steps[0].completed_entry_id == "source"
    assert plan.steps[1].status is SetupStepStatus.PENDING


def test_multiple_sources_require_explicit_reuse_selection() -> None:
    sources = (
        inventory_entry(ENTRY_TYPE_MEMPOOL, "first"),
        inventory_entry(ENTRY_TYPE_MEMPOOL, "second"),
    )
    plan = create_setup_plan((SetupModule.MEMPOOL,), sources, now=NOW)
    step = plan.steps[0]

    assert step.action == "select_existing"
    assert step.candidate_entry_ids == ("first", "second")

    selected = select_existing_entry(plan, step.step_id, "second", now=NOW)
    assert selected.steps[0].status is SetupStepStatus.REUSED
    assert selected.steps[0].completed_entry_id == "second"


def test_unavailable_existing_entry_stays_blocked_until_resolved() -> None:
    unavailable = inventory_entry(ENTRY_TYPE_MINER, "miner", loaded=False)
    plan = create_setup_plan(
        (SetupModule.MINER,),
        (unavailable,),
        now=NOW,
    )

    assert plan.steps[0].status is SetupStepStatus.BLOCKED
    assert plan.steps[0].error_code == "existing_entry_unavailable"
    resumed = reconcile_setup_plan(plan, (unavailable,), now=NOW)
    assert resumed.steps[0].status is SetupStepStatus.BLOCKED


def test_interrupted_provider_flow_is_completed_by_inventory_reconciliation() -> None:
    plan = create_setup_plan((SetupModule.MINER,), (), now=NOW)
    active = mark_step_in_progress(plan, "miner", now=NOW)
    created = inventory_entry(ENTRY_TYPE_MINER, "created")

    resumed = reconcile_setup_plan(active, (created,), now=NOW)

    assert resumed.steps[0].status is SetupStepStatus.REUSED
    assert resumed.steps[0].completed_entry_id == "created"
    assert next_step(resumed) is None
    assert resumed.completion_status is SetupCompletionStatus.COMPLETED


def test_new_unavailable_entry_blocks_interrupted_provider_flow() -> None:
    plan = create_setup_plan((SetupModule.MINER,), (), now=NOW)
    active = mark_step_in_progress(plan, "miner", now=NOW)
    unavailable = inventory_entry(ENTRY_TYPE_MINER, "created", loaded=False)

    resumed = reconcile_setup_plan(active, (unavailable,), now=NOW)

    assert resumed.steps[0].status is SetupStepStatus.BLOCKED
    assert resumed.steps[0].completed_entry_id == "created"
    assert resumed.steps[0].error_code == "completed_entry_unavailable"


def test_reconciliation_retains_terminal_steps() -> None:
    source = inventory_entry(ENTRY_TYPE_MEMPOOL, "source")
    plan = create_setup_plan((SetupModule.MEMPOOL,), (source,), now=NOW)

    resumed = reconcile_setup_plan(plan, (source,), now=NOW)

    assert resumed.steps == plan.steps
    assert resumed.current_step_id is None


def test_missing_completed_entry_is_blocked_without_reusing_another_identity() -> None:
    plan = create_setup_plan(
        (SetupModule.MINER,),
        (inventory_entry(ENTRY_TYPE_MINER, "original"),),
        now=NOW,
    )

    resumed = reconcile_setup_plan(
        plan, (inventory_entry(ENTRY_TYPE_MINER, "replacement"),), now=NOW
    )

    assert resumed.steps[0].status is SetupStepStatus.BLOCKED
    assert resumed.steps[0].error_code == "completed_entry_missing"


def test_stale_multiple_source_choice_returns_to_configuration() -> None:
    plan = create_setup_plan(
        (SetupModule.MEMPOOL,),
        (
            inventory_entry(ENTRY_TYPE_MEMPOOL, "first"),
            inventory_entry(ENTRY_TYPE_MEMPOOL, "second"),
        ),
        now=NOW,
    )

    resumed = reconcile_setup_plan(plan, (), now=NOW)

    assert resumed.steps[0].action == "configure"
    assert resumed.steps[0].candidate_entry_ids == ()


def test_additional_miner_is_an_explicit_new_step() -> None:
    plan = create_setup_plan(
        (SetupModule.MINER,),
        (inventory_entry(ENTRY_TYPE_MINER, "first"),),
        now=NOW,
    )

    expanded = add_miner_step(
        plan,
        (inventory_entry(ENTRY_TYPE_MINER, "first"),),
        now=NOW,
    )

    assert expanded.steps[-1].step_id == "miner-2"
    assert expanded.steps[-1].status is SetupStepStatus.PENDING
    assert expanded.steps[-1].baseline_entry_ids == ("first",)
    assert next_step(expanded) == expanded.steps[-1]

    resumed = reconcile_setup_plan(
        mark_step_in_progress(expanded, "miner-2", now=NOW),
        (inventory_entry(ENTRY_TYPE_MINER, "first"),),
        now=NOW,
    )
    assert resumed.steps[-1].status is SetupStepStatus.PENDING


def test_plan_round_trip_contains_no_provider_connection_data() -> None:
    source = inventory_entry(ENTRY_TYPE_MEMPOOL, "source")
    source = InventoryEntry(
        entry_id=source.entry_id,
        provider_type=source.provider_type,
        stable_identity="mempool:stable-hash",
        display_name="https://secret.invalid",
        status=source.status,
        capabilities=source.capabilities,
        dependencies=source.dependencies,
    )
    plan = create_setup_plan((SetupModule.MEMPOOL,), (source,), now=NOW)

    restored = SetupPlan.from_dict(plan.to_dict())
    serialized = str(restored.to_dict())

    assert restored == plan
    assert "secret.invalid" not in serialized


def test_plan_rejects_unknown_provider_type() -> None:
    plan = create_setup_plan((SetupModule.MEMPOOL,), (), now=NOW)
    payload = plan.to_dict()
    payload["steps"][0]["provider_type"] = "invented-provider"

    with pytest.raises(ValueError, match="step identity"):
        SetupPlan.from_dict(payload)


def test_empty_module_selection_is_rejected() -> None:
    with pytest.raises(ValueError, match="at least one"):
        create_setup_plan((), (), now=NOW)

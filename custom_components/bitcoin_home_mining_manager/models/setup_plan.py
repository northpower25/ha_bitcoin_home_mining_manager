"""Typed, serializable state for guided setup coordination."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime
from enum import StrEnum
from typing import Any

SETUP_PLAN_SCHEMA_VERSION = 1
_PLAN_PROVIDER_TYPES = frozenset(
    ("mempool", "miner", "pool_account", "workers", "energy")
)
_PLAN_ACTIONS = frozenset(
    ("configure", "assign", "reuse_existing", "select_existing", "review_existing")
)


class SetupModule(StrEnum):
    """Optional modules that the guided flow can coordinate."""

    MEMPOOL = "mempool"
    MINER = "miner"
    POOL_ACCOUNT = "pool_account"
    WORKERS = "workers"
    ENERGY = "energy"


class SetupStepStatus(StrEnum):
    """Deterministic state for one setup-plan step."""

    PENDING = "PENDING"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    REUSED = "REUSED"
    SKIPPED = "SKIPPED"
    FAILED = "FAILED"
    BLOCKED = "BLOCKED"


class SetupCompletionStatus(StrEnum):
    """Overall state of one persisted setup plan."""

    PENDING = "PENDING"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    PARTIAL = "PARTIAL"
    FAILED = "FAILED"


@dataclass(frozen=True, slots=True)
class SetupPlanStep:
    """One safe action in an independent provider flow."""

    step_id: str
    provider_type: str
    action: str
    target_identity: str | None = None
    dependencies: tuple[str, ...] = ()
    status: SetupStepStatus = SetupStepStatus.PENDING
    error_code: str | None = None
    completed_entry_id: str | None = None
    candidate_entry_ids: tuple[str, ...] = ()
    baseline_entry_ids: tuple[str, ...] = ()

    def to_dict(self) -> dict[str, Any]:
        """Serialize only allow-listed plan fields."""
        return {
            "step_id": self.step_id,
            "provider_type": self.provider_type,
            "action": self.action,
            "target_identity": self.target_identity,
            "dependencies": list(self.dependencies),
            "status": self.status.value,
            "error_code": self.error_code,
            "completed_entry_id": self.completed_entry_id,
            "candidate_entry_ids": list(self.candidate_entry_ids),
            "baseline_entry_ids": list(self.baseline_entry_ids),
        }

    @classmethod
    def from_dict(cls, value: dict[str, Any]) -> SetupPlanStep:
        """Restore and validate one allow-listed step."""
        step_id = str(value["step_id"])
        provider_type = str(value["provider_type"])
        action = str(value["action"])
        if not step_id or provider_type not in _PLAN_PROVIDER_TYPES:
            raise ValueError("invalid setup plan step identity")
        if action not in _PLAN_ACTIONS:
            raise ValueError("invalid setup plan action")
        dependencies = _string_tuple(value.get("dependencies", ()))
        if any(dependency not in _PLAN_PROVIDER_TYPES for dependency in dependencies):
            raise ValueError("invalid setup plan dependency")
        candidate_entry_ids = _string_tuple(value.get("candidate_entry_ids", ()))
        baseline_entry_ids = _string_tuple(value.get("baseline_entry_ids", ()))
        return cls(
            step_id=step_id,
            provider_type=provider_type,
            action=action,
            target_identity=_optional_string(value.get("target_identity")),
            dependencies=dependencies,
            status=SetupStepStatus(value["status"]),
            error_code=_optional_string(value.get("error_code")),
            completed_entry_id=_optional_string(value.get("completed_entry_id")),
            candidate_entry_ids=candidate_entry_ids,
            baseline_entry_ids=baseline_entry_ids,
        )


@dataclass(frozen=True, slots=True)
class SetupPlan:
    """Versioned plan that coordinates, but never creates, provider entries."""

    plan_id: str
    schema_version: int
    created_at: datetime
    updated_at: datetime
    selected_modules: tuple[SetupModule, ...]
    steps: tuple[SetupPlanStep, ...]
    current_step_id: str | None
    completion_status: SetupCompletionStatus

    def to_dict(self) -> dict[str, Any]:
        """Serialize the plan without provider secrets or form data."""
        return {
            "plan_id": self.plan_id,
            "schema_version": self.schema_version,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
            "selected_modules": [module.value for module in self.selected_modules],
            "steps": [step.to_dict() for step in self.steps],
            "current_step_id": self.current_step_id,
            "completion_status": self.completion_status.value,
        }

    @classmethod
    def from_dict(cls, value: dict[str, Any]) -> SetupPlan:
        """Restore a validated plan while rejecting future schema versions."""
        version = int(value["schema_version"])
        if version != SETUP_PLAN_SCHEMA_VERSION:
            raise ValueError("unsupported setup plan schema")
        steps = tuple(SetupPlanStep.from_dict(step) for step in value.get("steps", ()))
        selected_modules = tuple(
            SetupModule(module) for module in value["selected_modules"]
        )
        if not selected_modules or len({step.step_id for step in steps}) != len(steps):
            raise ValueError("invalid setup plan structure")
        current_step_id = _optional_string(value.get("current_step_id"))
        if current_step_id is not None and current_step_id not in {
            step.step_id for step in steps
        }:
            raise ValueError("invalid current setup step")
        return cls(
            plan_id=str(value["plan_id"]),
            schema_version=version,
            created_at=_parse_datetime(value["created_at"]),
            updated_at=_parse_datetime(value["updated_at"]),
            selected_modules=selected_modules,
            steps=steps,
            current_step_id=current_step_id,
            completion_status=SetupCompletionStatus(value["completion_status"]),
        )


def _parse_datetime(value: Any) -> datetime:
    """Parse an ISO timestamp and retain timezone-aware plan ordering."""
    parsed = datetime.fromisoformat(str(value))
    return parsed if parsed.tzinfo is not None else parsed.replace(tzinfo=UTC)


def _optional_string(value: Any) -> str | None:
    """Normalize a nullable persisted string."""
    return value if isinstance(value, str) and value else None


def _string_tuple(value: Any) -> tuple[str, ...]:
    """Validate and normalize a persisted string list."""
    if not isinstance(value, (list, tuple)) or not all(
        isinstance(item, str) for item in value
    ):
        raise TypeError("expected a list of strings")
    return tuple(value)

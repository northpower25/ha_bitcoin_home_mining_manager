"""Immutable tariff scope assignments."""

from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum

from .measurement import as_utc


class AssignmentScope(StrEnum):
    """Targets to which a tariff may be assigned."""

    GLOBAL = "global"
    SITE = "site"
    GROUP = "group"
    MINER = "miner"


@dataclass(frozen=True, slots=True)
class TariffAssignment:
    """A priority-bearing tariff assignment valid during half-open time."""

    assignment_id: str
    tariff_id: str
    scope: AssignmentScope
    target_id: str
    priority: int = 0
    valid_from: datetime | None = None
    valid_until: datetime | None = None

    def __post_init__(self) -> None:
        """Validate identifiers and normalize validity timestamps."""
        if not self.assignment_id.strip() or not self.tariff_id.strip():
            raise ValueError("assignment_id and tariff_id must not be empty")
        if self.scope is not AssignmentScope.GLOBAL and not self.target_id.strip():
            raise ValueError("target_id must not be empty for scoped assignments")
        valid_from = as_utc(self.valid_from) if self.valid_from is not None else None
        valid_until = as_utc(self.valid_until) if self.valid_until is not None else None
        if (
            valid_from is not None
            and valid_until is not None
            and valid_until <= valid_from
        ):
            raise ValueError("valid_until must be after valid_from")
        object.__setattr__(self, "valid_from", valid_from)
        object.__setattr__(self, "valid_until", valid_until)

    def is_active(self, at: datetime) -> bool:
        """Return whether this assignment applies at an instant."""
        instant = as_utc(at)
        return (self.valid_from is None or self.valid_from <= instant) and (
            self.valid_until is None or instant < self.valid_until
        )

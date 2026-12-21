"""Serializable local-miner to pool-worker mappings."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum
from typing import Any

from .measurement import as_utc


class WorkerMappingSource(StrEnum):
    """Authority for a worker mapping."""

    MANUAL = "manual"
    AUTOMATIC = "automatic"


class WorkerMappingStatus(StrEnum):
    """Validation state for a persisted worker association."""

    VERIFIED = "verified"
    MANUAL = "manual"
    AMBIGUOUS = "ambiguous"
    UNMATCHED = "unmatched"
    STALE = "stale"
    CONFLICT = "conflict"
    DATA_SOURCE_UNAVAILABLE = "data_source_unavailable"


@dataclass(frozen=True, slots=True)
class WorkerMapping:
    """One conservative, serializable worker association."""

    miner_id: str
    pool_id: str
    account_id: str
    worker_id: str
    mapping_source: WorkerMappingSource = WorkerMappingSource.MANUAL
    created_at: datetime | None = None
    validated_at: datetime | None = None
    mapping_status: WorkerMappingStatus | None = None
    conflict_reason: str | None = None

    def __post_init__(self) -> None:
        """Reject incomplete mappings."""
        values = (self.miner_id, self.pool_id, self.account_id, self.worker_id)
        if any(not value.strip() for value in values):
            raise ValueError("mapping identifiers must not be empty")
        if not isinstance(self.mapping_source, WorkerMappingSource):
            object.__setattr__(
                self, "mapping_source", WorkerMappingSource(self.mapping_source)
            )
        if self.created_at is not None:
            object.__setattr__(self, "created_at", as_utc(self.created_at))
        if self.validated_at is not None:
            object.__setattr__(self, "validated_at", as_utc(self.validated_at))
        default_status = (
            WorkerMappingStatus.MANUAL
            if self.mapping_source is WorkerMappingSource.MANUAL
            else WorkerMappingStatus.VERIFIED
        )
        object.__setattr__(
            self,
            "mapping_status",
            WorkerMappingStatus(self.mapping_status)
            if self.mapping_status is not None
            else default_status,
        )
        if self.conflict_reason is not None and not self.conflict_reason.strip():
            raise ValueError("conflict_reason must not be blank")

    def to_dict(self) -> dict[str, str | None]:
        """Serialize only stable identifiers and mapping authority."""
        return {
            "miner_id": self.miner_id,
            "pool_id": self.pool_id,
            "account_id": self.account_id,
            "worker_id": self.worker_id,
            "mapping_source": self.mapping_source.value,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "validated_at": (
                self.validated_at.isoformat() if self.validated_at else None
            ),
            "mapping_status": self.mapping_status.value,
            "conflict_reason": self.conflict_reason,
        }

    @classmethod
    def from_dict(cls, value: dict[str, Any]) -> WorkerMapping:
        """Restore a mapping from allow-listed serializable fields."""
        if not isinstance(value, dict):
            raise ValueError("mapping must be an object")
        return cls(
            miner_id=str(value["miner_id"]),
            pool_id=str(value["pool_id"]),
            account_id=str(value["account_id"]),
            worker_id=str(value["worker_id"]),
            mapping_source=WorkerMappingSource(
                str(value.get("mapping_source", value.get("source")))
            ),
            created_at=_optional_datetime(value.get("created_at")),
            validated_at=_optional_datetime(value.get("validated_at")),
            mapping_status=(
                WorkerMappingStatus(
                    str(value.get("mapping_status", value.get("status")))
                )
                if value.get("mapping_status", value.get("status")) is not None
                else None
            ),
            conflict_reason=(
                str(value["conflict_reason"])
                if value.get("conflict_reason") is not None
                else None
            ),
        )

    @property
    def source(self) -> WorkerMappingSource:
        """Compatibility alias for mapping_source."""
        return self.mapping_source

    @property
    def status(self) -> WorkerMappingStatus:
        """Compatibility alias for mapping_status."""
        assert self.mapping_status is not None
        return self.mapping_status


PoolWorkerMapping = WorkerMapping


def _optional_datetime(value: Any) -> datetime | None:
    if value is None:
        return None
    parsed = datetime.fromisoformat(str(value))
    return as_utc(parsed)

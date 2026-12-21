"""Serializable local-miner to pool-worker mappings."""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum
from typing import Any


class WorkerMappingSource(StrEnum):
    """Authority for a worker mapping."""

    MANUAL = "manual"
    AUTOMATIC = "automatic"


@dataclass(frozen=True, slots=True)
class WorkerMapping:
    """One conservative, serializable worker association."""

    miner_id: str
    pool_id: str
    account_id: str
    worker_id: str
    source: WorkerMappingSource = WorkerMappingSource.MANUAL

    def __post_init__(self) -> None:
        """Reject incomplete mappings."""
        values = (self.miner_id, self.pool_id, self.account_id, self.worker_id)
        if any(not value.strip() for value in values):
            raise ValueError("mapping identifiers must not be empty")
        if not isinstance(self.source, WorkerMappingSource):
            object.__setattr__(self, "source", WorkerMappingSource(self.source))

    def to_dict(self) -> dict[str, str]:
        """Serialize only stable identifiers and mapping authority."""
        return {
            "miner_id": self.miner_id,
            "pool_id": self.pool_id,
            "account_id": self.account_id,
            "worker_id": self.worker_id,
            "source": self.source.value,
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
            source=WorkerMappingSource(str(value["source"])),
        )


PoolWorkerMapping = WorkerMapping

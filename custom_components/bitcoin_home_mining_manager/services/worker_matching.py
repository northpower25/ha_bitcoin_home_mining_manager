"""Deterministic, conservative local-miner/pool-worker matching."""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum
from typing import Any

from ..models.pool_worker import PoolWorkerSnapshot
from ..models.worker_mapping import WorkerMapping, WorkerMappingSource


class WorkerMatchClassification(StrEnum):
    """Outcome for one local worker lookup."""

    MATCHED = "matched"
    AMBIGUOUS = "ambiguous"
    UNMAPPED = "unmapped"
    STALE = "stale"


@dataclass(frozen=True, slots=True)
class WorkerMatchResult:
    """One deterministic match result."""

    miner_id: str
    classification: WorkerMatchClassification
    mapping: WorkerMapping | None
    candidates: tuple[str, ...] = ()

    @property
    def matched(self) -> bool:
        """Return whether a single safe mapping exists."""
        return self.classification is WorkerMatchClassification.MATCHED


class WorkerMappingStorage:
    """Serializable mapping collection without Home Assistant lifecycle writes."""

    def __init__(self, mappings: tuple[WorkerMapping, ...] = ()) -> None:
        """Initialize from immutable validated mappings."""
        self._mappings: dict[str, WorkerMapping] = {}
        for mapping in mappings:
            existing = self._mappings.get(mapping.miner_id)
            if existing is None or existing.source is not WorkerMappingSource.MANUAL:
                self._mappings[mapping.miner_id] = mapping

    @property
    def mappings(self) -> tuple[WorkerMapping, ...]:
        """Return stable mappings ordered by local identity."""
        return tuple(self._mappings[key] for key in sorted(self._mappings))

    def set_manual(self, mapping: WorkerMapping) -> WorkerMapping:
        """Add a manual mapping without letting automatic data overwrite it."""
        existing = self._mappings.get(mapping.miner_id)
        if (
            existing is not None
            and existing.source is WorkerMappingSource.MANUAL
            and existing != mapping
        ):
            return existing
        manual = WorkerMapping(
            miner_id=mapping.miner_id,
            pool_id=mapping.pool_id,
            account_id=mapping.account_id,
            worker_id=mapping.worker_id,
            mapping_source=WorkerMappingSource.MANUAL,
        )
        self._mappings[manual.miner_id] = manual
        return manual

    def remove_manual(self, miner_id: str) -> bool:
        """Explicitly revoke one confirmed mapping."""
        existing = self._mappings.get(miner_id)
        if existing is None or existing.source is not WorkerMappingSource.MANUAL:
            return False
        del self._mappings[miner_id]
        return True

    def to_dict(self) -> dict[str, list[dict[str, str | None]]]:
        """Serialize only allow-listed mapping fields."""
        return {"mappings": [mapping.to_dict() for mapping in self.mappings]}

    @classmethod
    def from_dict(cls, value: dict[str, Any]) -> WorkerMappingStorage:
        """Restore one serializable mapping collection."""
        raw_mappings = value.get("mappings")
        if not isinstance(raw_mappings, list):
            raise ValueError("mappings must be a list")
        return cls(tuple(WorkerMapping.from_dict(mapping) for mapping in raw_mappings))


def match_worker(
    local_worker: object,
    pool_workers: tuple[PoolWorkerSnapshot, ...] | list[PoolWorkerSnapshot],
    *,
    pool_id: str = "ocean",
    account_id: str | None = None,
    existing_mappings: tuple[WorkerMapping, ...] = (),
) -> WorkerMatchResult:
    """Match by manual authority, then one exact worker ID inside one account."""
    miner_id = _local_identifier(local_worker)
    existing_manual = next(
        (
            mapping
            for mapping in existing_mappings
            if mapping.miner_id == miner_id
            and mapping.source is WorkerMappingSource.MANUAL
        ),
        None,
    )
    if existing_manual is not None:
        if (
            existing_manual.pool_id != pool_id
            or account_id is not None
            and existing_manual.account_id != account_id
        ):
            return WorkerMatchResult(
                miner_id,
                WorkerMatchClassification.STALE,
                existing_manual,
                (existing_manual.worker_id,),
            )
        return WorkerMatchResult(
            miner_id,
            WorkerMatchClassification.MATCHED,
            existing_manual,
            (existing_manual.worker_id,),
        )

    candidates = tuple(
        worker
        for worker in pool_workers
        if worker.pool_id == pool_id
        and (account_id is None or worker.account_id == account_id)
        and worker.worker_id == miner_id
    )
    candidate_ids = tuple(sorted(worker.worker_id for worker in candidates))
    if len(candidates) == 0:
        return WorkerMatchResult(
            miner_id, WorkerMatchClassification.UNMAPPED, None, candidate_ids
        )
    if len(candidates) > 1:
        return WorkerMatchResult(
            miner_id, WorkerMatchClassification.AMBIGUOUS, None, candidate_ids
        )
    worker = candidates[0]
    return WorkerMatchResult(
        miner_id,
        WorkerMatchClassification.MATCHED,
        WorkerMapping(
            miner_id=miner_id,
            pool_id=worker.pool_id,
            account_id=worker.account_id,
            worker_id=worker.worker_id,
            mapping_source=WorkerMappingSource.AUTOMATIC,
        ),
        (worker.worker_id,),
    )


def match_workers(
    local_workers: tuple[object, ...] | list[object],
    pool_workers: tuple[PoolWorkerSnapshot, ...] | list[PoolWorkerSnapshot],
    *,
    pool_id: str = "ocean",
    account_id: str | None = None,
    existing_mappings: tuple[WorkerMapping, ...] = (),
) -> tuple[WorkerMatchResult, ...]:
    """Match independent local workers without mutating existing authority."""
    return tuple(
        match_worker(
            local,
            pool_workers,
            pool_id=pool_id,
            account_id=account_id,
            existing_mappings=existing_mappings,
        )
        for local in local_workers
    )


def _local_identifier(worker: object) -> str:
    if isinstance(worker, str):
        identifier = worker
    else:
        identifier = getattr(worker, "worker_id", getattr(worker, "miner_id", None))
    if not isinstance(identifier, str) or not identifier.strip():
        raise ValueError("local worker needs a worker_id or miner_id")
    return identifier


deterministic_match_worker = match_worker

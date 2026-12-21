"""Deterministic, conservative local-miner/pool-worker matching."""

from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import UTC, datetime
from enum import StrEnum
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from ..const import DOMAIN
from ..models.pool_worker import PoolWorkerSnapshot
from ..models.worker_mapping import (
    WorkerMapping,
    WorkerMappingSource,
    WorkerMappingStatus,
)

_LOGGER = logging.getLogger(__name__)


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
            created_at=mapping.created_at,
            validated_at=mapping.validated_at or datetime.now(UTC),
            mapping_status=WorkerMappingStatus.MANUAL,
            conflict_reason=mapping.conflict_reason,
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


class HomeAssistantWorkerMappingStore:
    """Persist worker associations with Home Assistant's storage mechanism."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize integration-scoped mapping storage."""
        self._store: Store[dict[str, Any]] = Store(hass, 1, f"{DOMAIN}.worker_mappings")
        self._storage = WorkerMappingStorage()

    @property
    def mappings(self) -> tuple[WorkerMapping, ...]:
        """Return the currently loaded mappings."""
        return self._storage.mappings

    async def async_load(self) -> tuple[WorkerMapping, ...]:
        """Load and validate allow-listed persisted mappings."""
        payload = await self._store.async_load()
        if payload is None:
            self._storage = WorkerMappingStorage()
            return ()
        try:
            self._storage = WorkerMappingStorage.from_dict(payload)
        except (KeyError, TypeError, ValueError):
            self._storage = WorkerMappingStorage()
            _LOGGER.warning("Discarded invalid persisted worker mappings")
        return self._storage.mappings

    async def async_set_manual(self, mapping: WorkerMapping) -> WorkerMapping:
        """Persist one manual association without overwriting a prior one."""
        stored = self._storage.set_manual(mapping)
        await self._store.async_save(self._storage.to_dict())
        return stored

    async def async_remove_manual(self, miner_id: str) -> bool:
        """Persist explicit removal of one manual association."""
        if not self._storage.remove_manual(miner_id):
            return False
        await self._store.async_save(self._storage.to_dict())
        return True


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
        candidate_matches = tuple(
            worker
            for worker in pool_workers
            if worker.pool_id == existing_manual.pool_id
            and worker.account_id == existing_manual.account_id
            and worker.worker_id == existing_manual.worker_id
        )
        if len(candidate_matches) > 1:
            ambiguous = WorkerMapping(
                miner_id=existing_manual.miner_id,
                pool_id=existing_manual.pool_id,
                account_id=existing_manual.account_id,
                worker_id=existing_manual.worker_id,
                mapping_source=existing_manual.mapping_source,
                created_at=existing_manual.created_at,
                validated_at=existing_manual.validated_at,
                mapping_status=WorkerMappingStatus.AMBIGUOUS,
                conflict_reason="manual worker appears more than once",
            )
            return WorkerMatchResult(
                miner_id,
                WorkerMatchClassification.AMBIGUOUS,
                ambiguous,
                (existing_manual.worker_id,),
            )
        if not candidate_matches:
            stale = WorkerMapping(
                miner_id=existing_manual.miner_id,
                pool_id=existing_manual.pool_id,
                account_id=existing_manual.account_id,
                worker_id=existing_manual.worker_id,
                mapping_source=existing_manual.mapping_source,
                created_at=existing_manual.created_at,
                validated_at=existing_manual.validated_at,
                mapping_status=WorkerMappingStatus.STALE,
                conflict_reason="manual worker is absent from current observations",
            )
            return WorkerMatchResult(
                miner_id,
                WorkerMatchClassification.STALE,
                stale,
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

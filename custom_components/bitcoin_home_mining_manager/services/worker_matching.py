"""Deterministic, conservative local-miner/pool-worker matching."""

from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime
from enum import StrEnum
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from ..const import DOMAIN
from ..models.miner import MinerPoolConfiguration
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
        self._mappings: dict[tuple[str, str, str], WorkerMapping] = {}
        for mapping in mappings:
            key = _mapping_key(mapping)
            existing = self._mappings.get(key)
            if existing is None or existing.source is not WorkerMappingSource.MANUAL:
                self._mappings[key] = mapping

    @property
    def mappings(self) -> tuple[WorkerMapping, ...]:
        """Return stable mappings ordered by local identity."""
        return tuple(self._mappings[key] for key in sorted(self._mappings))

    def set_manual(
        self, mapping: WorkerMapping, *, replace: bool = False
    ) -> WorkerMapping:
        """Add a manual mapping without letting automatic data overwrite it."""
        key = _mapping_key(mapping)
        existing = self._mappings.get(key)
        if (
            existing is not None
            and existing.source is WorkerMappingSource.MANUAL
            and existing != mapping
            and not replace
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
        self._mappings[key] = manual
        return manual

    def set_automatic(self, mapping: WorkerMapping) -> WorkerMapping | None:
        """Persist one automatic mapping without overriding manual authority."""
        automatic = WorkerMapping(
            miner_id=mapping.miner_id,
            pool_id=mapping.pool_id,
            account_id=mapping.account_id,
            worker_id=mapping.worker_id,
            mapping_source=WorkerMappingSource.AUTOMATIC,
            created_at=mapping.created_at or datetime.now(UTC),
            validated_at=mapping.validated_at or datetime.now(UTC),
            mapping_status=mapping.status,
        )
        key = _mapping_key(automatic)
        existing = self._mappings.get(key)
        if existing is not None and existing.source is WorkerMappingSource.MANUAL:
            return None
        self._mappings[key] = automatic
        return automatic

    def remove_manual(
        self,
        miner_id: str,
        pool_id: str | None = None,
        account_id: str | None = None,
    ) -> bool:
        """Explicitly revoke one confirmed mapping."""
        keys = [
            key
            for key, mapping in self._mappings.items()
            if mapping.miner_id == miner_id
            and mapping.source is WorkerMappingSource.MANUAL
            and (pool_id is None or mapping.pool_id == pool_id)
            and (account_id is None or mapping.account_id == account_id)
        ]
        for key in keys:
            del self._mappings[key]
        return bool(keys)

    def mark_automatic_missing(
        self,
        pool_id: str,
        account_id: str,
        observed_worker_ids: set[str],
        unmatched_miner_ids: set[str] | None = None,
    ) -> bool:
        """Mark disappeared automatic workers stale without deleting history."""
        changed = False
        unmatched_miner_ids = unmatched_miner_ids or set()
        for key, mapping in self._mappings.copy().items():
            if (
                mapping.source is WorkerMappingSource.AUTOMATIC
                and mapping.pool_id == pool_id
                and mapping.account_id == account_id
                and (
                    mapping.worker_id not in observed_worker_ids
                    or (
                        mapping.miner_id in unmatched_miner_ids
                        and mapping.status is not WorkerMappingStatus.CONFLICT
                    )
                )
                and mapping.status is not WorkerMappingStatus.STALE
            ):
                self._mappings[key] = WorkerMapping(
                    miner_id=mapping.miner_id,
                    pool_id=mapping.pool_id,
                    account_id=mapping.account_id,
                    worker_id=mapping.worker_id,
                    mapping_source=WorkerMappingSource.AUTOMATIC,
                    created_at=mapping.created_at,
                    validated_at=mapping.validated_at,
                    mapping_status=WorkerMappingStatus.STALE,
                    conflict_reason="worker absent from latest successful observation",
                )
                changed = True
        return changed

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
        self._listeners: list[Callable[[], None]] = []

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

    async def async_set_manual(
        self, mapping: WorkerMapping, *, replace: bool = False
    ) -> WorkerMapping:
        """Persist one manual association without overwriting a prior one."""
        stored = self._storage.set_manual(mapping, replace=replace)
        await self._store.async_save(self._storage.to_dict())
        self._notify()
        return stored

    async def async_set_automatic(self, mapping: WorkerMapping) -> WorkerMapping | None:
        """Persist a verified automatic association."""
        stored = self._storage.set_automatic(mapping)
        await self._store.async_save(self._storage.to_dict())
        if stored is not None:
            self._notify()
        return stored

    async def async_reconcile_automatic(
        self,
        pool_id: str,
        account_id: str,
        observed_worker_ids: set[str],
        unmatched_miner_ids: set[str] | None = None,
    ) -> bool:
        """Retain disappeared workers as stale records."""
        changed = self._storage.mark_automatic_missing(
            pool_id, account_id, observed_worker_ids, unmatched_miner_ids
        )
        if changed:
            await self._store.async_save(self._storage.to_dict())
            self._notify()
        return changed

    async def async_remove_manual(
        self,
        miner_id: str,
        pool_id: str | None = None,
        account_id: str | None = None,
    ) -> bool:
        """Persist explicit removal of one manual association."""
        if not self._storage.remove_manual(miner_id, pool_id, account_id):
            return False
        await self._store.async_save(self._storage.to_dict())
        self._notify()
        return True

    def async_add_listener(self, listener: Callable[[], None]) -> Callable[[], None]:
        """Subscribe to persisted mapping changes."""
        self._listeners.append(listener)

        def remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return remove

    def _notify(self) -> None:
        for listener in tuple(self._listeners):
            listener()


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
            and mapping.pool_id == pool_id
            and (account_id is None or mapping.account_id == account_id)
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


def match_ocean_pool_configurations(
    miner_id: str,
    pool_configurations: tuple[MinerPoolConfiguration, ...],
    pool_workers: tuple[PoolWorkerSnapshot, ...],
    account_id: str,
) -> WorkerMatchResult:
    """Match one OCEAN account and worker name without generic username splitting."""
    candidates: dict[str, WorkerMapping] = {}
    for configuration in pool_configurations:
        if configuration.username is None or not _is_ocean_host(configuration.host):
            continue
        worker_name = _ocean_worker_name(configuration.username, account_id)
        if worker_name is None:
            continue
        for worker in pool_workers:
            if worker.pool_id != "ocean" or worker.account_id != account_id:
                continue
            if worker.worker_id not in {
                configuration.username,
                worker_name,
                f"{account_id}.{worker_name}",
            }:
                continue
            candidates[f"{worker.account_id}\0{worker.worker_id}"] = WorkerMapping(
                miner_id=miner_id,
                pool_id=worker.pool_id,
                account_id=worker.account_id,
                worker_id=worker.worker_id,
                mapping_source=WorkerMappingSource.AUTOMATIC,
            )
    if len(candidates) == 1:
        mapping = next(iter(candidates.values()))
        return WorkerMatchResult(
            miner_id,
            WorkerMatchClassification.MATCHED,
            mapping,
            (mapping.worker_id,),
        )
    if candidates:
        return WorkerMatchResult(
            miner_id,
            WorkerMatchClassification.AMBIGUOUS,
            None,
            tuple(sorted(mapping.worker_id for mapping in candidates.values())),
        )
    return WorkerMatchResult(miner_id, WorkerMatchClassification.UNMAPPED, None, ())


def _local_identifier(worker: object) -> str:
    if isinstance(worker, str):
        identifier = worker
    else:
        identifier = getattr(worker, "worker_id", getattr(worker, "miner_id", None))
    if not isinstance(identifier, str) or not identifier.strip():
        raise ValueError("local worker needs a worker_id or miner_id")
    return identifier


def _ocean_worker_name(username: str, account_id: str) -> str | None:
    prefix = f"{account_id}."
    if username.startswith(prefix) and len(username) > len(prefix):
        return username[len(prefix) :]
    return None


def _is_ocean_host(host: str) -> bool:
    hostname = host.casefold().rstrip(".")
    return hostname == "ocean.xyz" or hostname.endswith(".ocean.xyz")


def parse_ocean_pool_username(
    host: str, username: str | None
) -> tuple[str, str] | None:
    """Split only an OCEAN account and worker identity."""
    if username is None or not _is_ocean_host(host):
        return None
    account_id, separator, worker_id = username.partition(".")
    if not separator or not account_id or not worker_id:
        return None
    return account_id, worker_id


def _mapping_key(mapping: WorkerMapping) -> tuple[str, str, str]:
    return mapping.miner_id, mapping.pool_id, mapping.account_id


deterministic_match_worker = match_worker

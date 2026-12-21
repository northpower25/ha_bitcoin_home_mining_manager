"""Deterministic synthetic worker matching tests."""

from datetime import UTC, datetime

from custom_components.bitcoin_home_mining_manager.models import (
    PoolAccount,
    PoolWorker,
    PoolWorkerSnapshot,
    WorkerMapping,
    WorkerMappingSource,
)
from custom_components.bitcoin_home_mining_manager.services.worker_matching import (
    WorkerMappingStorage,
    WorkerMatchClassification,
    match_worker,
)

NOW = datetime(2025, 1, 1, tzinfo=UTC)


def worker(worker_id: str, account_id: str = "account") -> PoolWorkerSnapshot:
    return PoolWorkerSnapshot(
        PoolWorker(PoolAccount("ocean", account_id), worker_id), NOW
    )


def test_manual_mapping_has_priority_and_serializes() -> None:
    manual = WorkerMapping(
        "local-id",
        "ocean",
        "manual-account",
        "pool-worker",
        WorkerMappingSource.MANUAL,
    )

    result = match_worker(
        "local-id", (worker("local-id"),), existing_mappings=(manual,)
    )
    restored = WorkerMappingStorage.from_dict(WorkerMappingStorage((manual,)).to_dict())

    assert result.classification is WorkerMatchClassification.MATCHED
    assert result.mapping == manual
    assert restored.mappings == (manual,)


def test_unique_exact_worker_id_is_automatic() -> None:
    result = match_worker("local-id", (worker("other"), worker("local-id")))

    assert result.matched
    assert result.mapping.worker_id == "local-id"
    assert result.mapping.source is WorkerMappingSource.AUTOMATIC


def test_same_id_across_accounts_is_ambiguous_without_account_scope() -> None:
    result = match_worker(
        "local-id", (worker("local-id", "one"), worker("local-id", "two"))
    )

    assert result.classification is WorkerMatchClassification.AMBIGUOUS
    assert result.mapping is None


def test_no_exact_id_is_unmapped() -> None:
    result = match_worker("local-id", (worker("different"),))

    assert result.classification is WorkerMatchClassification.UNMAPPED

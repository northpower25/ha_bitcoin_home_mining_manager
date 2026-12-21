"""Deterministic synthetic worker matching tests."""

from datetime import UTC, datetime

from custom_components.bitcoin_home_mining_manager.models import (
    MinerPoolConfiguration,
    PoolAccount,
    PoolWorker,
    PoolWorkerSnapshot,
    WorkerMapping,
    WorkerMappingSource,
)
from custom_components.bitcoin_home_mining_manager.services.worker_matching import (
    HomeAssistantWorkerMappingStore,
    WorkerMappingStorage,
    WorkerMatchClassification,
    match_ocean_pool_configurations,
    match_worker,
    parse_ocean_pool_username,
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
        "local-id",
        (worker("pool-worker", "manual-account"),),
        existing_mappings=(manual,),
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


def test_manual_mapping_is_stale_when_worker_disappears() -> None:
    manual = WorkerMapping(
        "local-id",
        "ocean",
        "manual-account",
        "pool-worker",
        WorkerMappingSource.MANUAL,
    )

    result = match_worker(
        "local-id",
        (worker("different", "manual-account"),),
        existing_mappings=(manual,),
    )

    assert result.classification is WorkerMatchClassification.STALE
    assert result.mapping.status.value == "stale"


async def test_home_assistant_store_persists_manual_mapping(hass) -> None:
    mapping = WorkerMapping(
        "local-id",
        "ocean",
        "manual-account",
        "pool-worker",
        WorkerMappingSource.MANUAL,
    )
    first = HomeAssistantWorkerMappingStore(hass)

    await first.async_set_manual(mapping)
    restored = await HomeAssistantWorkerMappingStore(hass).async_load()

    assert len(restored) == 1
    assert restored[0].miner_id == mapping.miner_id
    assert restored[0].worker_id == mapping.worker_id
    assert restored[0].source is WorkerMappingSource.MANUAL


def test_duplicate_worker_candidates_are_retained_as_conflict() -> None:
    storage = WorkerMappingStorage()
    for miner_id in ("miner-a", "miner-b"):
        storage.set_automatic(
            WorkerMapping(
                miner_id,
                "ocean",
                "account",
                "account.worker",
                WorkerMappingSource.AUTOMATIC,
                mapping_status="conflict",
                conflict_reason="multiple miners identify the same worker",
            )
        )

    assert {mapping.status.value for mapping in storage.mappings} == {"conflict"}
    assert storage.mark_automatic_missing(
        "ocean",
        "account",
        {"account.worker"},
        {"miner-a", "miner-b"},
    )
    assert {mapping.status.value for mapping in storage.mappings} == {"stale"}


def test_ocean_configuration_matches_exact_provider_account_and_worker() -> None:
    result = match_ocean_pool_configurations(
        "miner-id",
        (
            MinerPoolConfiguration(
                0,
                "mine.ocean.xyz",
                3333,
                "account.worker-a",
                True,
            ),
        ),
        (worker("account.worker-a", "account"), worker("other", "account")),
        "account",
    )

    assert result.classification is WorkerMatchClassification.MATCHED
    assert result.mapping is not None
    assert result.mapping.source is WorkerMappingSource.AUTOMATIC


def test_ocean_configuration_does_not_split_another_account() -> None:
    result = match_ocean_pool_configurations(
        "miner-id",
        (MinerPoolConfiguration(0, "mine.ocean.xyz", 3333, "other.worker-a", True),),
        (worker("other.worker-a", "account"),),
        "account",
    )

    assert result.classification is WorkerMatchClassification.UNMAPPED


def test_worker_storage_supports_multiple_pool_accounts_and_stale_history() -> None:
    storage = WorkerMappingStorage()
    first = storage.set_automatic(
        WorkerMapping(
            "miner-id",
            "ocean",
            "account-one",
            "one.worker",
            WorkerMappingSource.AUTOMATIC,
        )
    )
    second = storage.set_automatic(
        WorkerMapping(
            "miner-id",
            "ocean",
            "account-two",
            "two.worker",
            WorkerMappingSource.AUTOMATIC,
        )
    )

    assert first is not None
    assert second is not None
    assert len(storage.mappings) == 2
    assert storage.mark_automatic_missing("ocean", "account-one", set())
    stale = next(
        mapping for mapping in storage.mappings if mapping.account_id == "account-one"
    )
    assert stale.status.value == "stale"


def test_non_ocean_host_does_not_create_automatic_mapping() -> None:
    result = match_ocean_pool_configurations(
        "miner-id",
        (
            MinerPoolConfiguration(
                0, "another.pool.invalid", 3333, "account.worker-a", True
            ),
        ),
        (worker("account.worker-a", "account"),),
        "account",
    )

    assert result.classification is WorkerMatchClassification.UNMAPPED


def test_ocean_username_is_split_only_for_ocean_host() -> None:
    assert parse_ocean_pool_username("mine.ocean.xyz", "account.worker-a") == (
        "account",
        "worker-a",
    )
    assert parse_ocean_pool_username("another.pool.invalid", "account.worker-a") is None
    assert parse_ocean_pool_username("mine.ocean.xyz", "account-without-worker") is None


def test_stale_reconciliation_preserves_unloaded_miner_mapping() -> None:
    storage = WorkerMappingStorage()
    storage.set_automatic(
        WorkerMapping(
            "unloaded-miner",
            "ocean",
            "account",
            "account.worker",
            WorkerMappingSource.AUTOMATIC,
        )
    )

    assert not storage.mark_automatic_missing("ocean", "account", {"account.worker"})
    assert storage.mappings[0].status.value == "verified"


def test_stale_reconciliation_marks_loaded_miner_after_pool_change() -> None:
    storage = WorkerMappingStorage()
    storage.set_automatic(
        WorkerMapping(
            "loaded-miner",
            "ocean",
            "account",
            "account.worker",
            WorkerMappingSource.AUTOMATIC,
        )
    )

    assert storage.mark_automatic_missing(
        "ocean",
        "account",
        {"account.worker"},
        {"loaded-miner"},
    )
    assert storage.mappings[0].status.value == "stale"

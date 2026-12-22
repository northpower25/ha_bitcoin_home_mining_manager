"""Home Assistant guided setup orchestration tests."""

from datetime import UTC, datetime
from inspect import signature
from types import SimpleNamespace

import pytest
from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.mempool import (
    MempoolProvider,
)
from custom_components.bitcoin_home_mining_manager.const import (
    CONF_GUIDED_ACTION,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_MINER_METHOD,
    CONF_OCEAN_ACCOUNT_ID,
    CONF_OCEAN_MEMPOOL_ENTRY_ID,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_PROVIDER_TYPE,
    CONF_SETUP_MODULES,
    DOMAIN,
    ENTRY_TYPE_COMPLETE,
    ENTRY_TYPE_MEMPOOL,
)
from custom_components.bitcoin_home_mining_manager.models import (
    MinerIdentity,
    MinerPoolConfiguration,
    WorkerMapping,
    WorkerMappingSource,
)
from custom_components.bitcoin_home_mining_manager.models.pool_worker import (
    PoolWorkerSnapshot,
)
from custom_components.bitcoin_home_mining_manager.services.worker_matching import (
    HomeAssistantWorkerMappingStore,
)


async def _start_guided_flow(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    return await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_PROVIDER_TYPE: ENTRY_TYPE_COMPLETE}
    )


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_user_flow_offers_guided_setup_without_unrelated_fields(hass) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )

    assert result["step_id"] == "user"
    selector_config = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == CONF_PROVIDER_TYPE
    )
    assert ENTRY_TYPE_COMPLETE in selector_config["options"]
    assert next(iter(result["data_schema"].schema)).default() == ENTRY_TYPE_COMPLETE


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_completed_miner_step_advances_to_pool_account(hass, monkeypatch) -> None:
    base_url = "https://mempool.invalid"

    async def validate_prices(_self, _currencies):
        return SimpleNamespace()

    monkeypatch.setattr(MempoolProvider, "async_get_prices", validate_prices)
    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow."
        "async_get_clientsession",
        lambda _hass: object(),
    )

    async def probe_snapshot(_self, _host):
        return SimpleNamespace(
            identity=MinerIdentity(
                miner_id="miner:synthetic",
                manufacturer="Synthetic",
                model="Synthetic miner",
                hardware_revision=None,
                firmware_family="synthetic",
                firmware_version=None,
                stable_hardware_id="synthetic",
                identity_source="synthetic",
            )
        )

    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow."
        "BitcoinMiningConfigFlow._async_probe_snapshot",
        probe_snapshot,
    )

    async def validate_ocean_account(_self, _account_id):
        return None

    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow."
        "BitcoinMiningConfigFlow._async_validate_ocean_account",
        validate_ocean_account,
    )

    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {CONF_SETUP_MODULES: ["miner", "pool_account", "workers", "energy"]},
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "mempool"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_MEMPOOL_BASE_URL: base_url,
            CONF_MEMPOOL_CURRENCIES: ["USD"],
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "miner"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MINER_METHOD: "manual"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": "miner.local"}
    )
    assert result["step_id"] == "guided_summary"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "ocean"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_OCEAN_MEMPOOL_ENTRY_ID: "__guided_pending_mempool__",
            CONF_OCEAN_ACCOUNT_ID: "synthetic-account",
        },
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "guided_workers"

    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["step_id"] == "guided_summary"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "energy"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_miner_only_setup_routes_to_existing_miner_flow(hass) -> None:
    result = await _start_guided_flow(hass)
    assert result["step_id"] == "guided_modules"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["miner"]}
    )
    assert result["step_id"] == "guided_summary"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "miner"
    assert not hass.config_entries.async_entries(DOMAIN)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_module_selection_requires_at_least_one_module(hass) -> None:
    result = await _start_guided_flow(hass)

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: []}
    )

    assert result["step_id"] == "guided_modules"
    assert result["errors"] == {"base": "no_components"}


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_guided_setup_preselects_every_component(hass) -> None:
    result = await _start_guided_flow(hass)

    modules = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == CONF_SETUP_MODULES
    )

    assert set(next(iter(result["data_schema"].schema)).default()) == {
        "mempool",
        "miner",
        "pool_account",
        "workers",
        "energy",
    }
    assert len(modules["options"]) == 5


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_existing_unique_source_is_reused_without_duplicate_flow(hass) -> None:
    source = MockConfigEntry(
        domain=DOMAIN,
        state=ConfigEntryState.LOADED,
        title="Existing source",
        unique_id="mempool:stable",
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://mempool.invalid",
            CONF_PROVIDER_INSTANCE_ID: "mempool:stable",
        },
    )
    source.add_to_hass(hass)
    result = await _start_guided_flow(hass)

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["mempool"]}
    )

    assert result["step_id"] == "guided_summary"
    action = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == CONF_GUIDED_ACTION
    )
    assert "finish" in action["options"]
    assert result["description_placeholders"]["completed"] == "1"
    assert len(hass.config_entries.async_entries(DOMAIN)) == 1


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_multiple_sources_require_explicit_selection(hass) -> None:
    for entry_id in ("first", "second"):
        MockConfigEntry(
            domain=DOMAIN,
            entry_id=entry_id,
            state=ConfigEntryState.LOADED,
            title=f"Source {entry_id}",
            data={
                CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
                CONF_MEMPOOL_BASE_URL: f"https://{entry_id}.invalid",
                CONF_PROVIDER_INSTANCE_ID: f"mempool:{entry_id}",
            },
        ).add_to_hass(hass)
    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["mempool"]}
    )

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "guided_reuse"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"guided_reuse_entry": "second"}
    )
    assert result["step_id"] == "guided_summary"
    assert result["description_placeholders"]["completed"] == "1"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_pool_flow_is_limited_to_selected_mempool_dependency(hass) -> None:
    for entry_id in ("first", "second"):
        MockConfigEntry(
            domain=DOMAIN,
            entry_id=entry_id,
            state=ConfigEntryState.LOADED,
            data={
                CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
                CONF_PROVIDER_INSTANCE_ID: f"mempool:{entry_id}",
                CONF_MEMPOOL_BASE_URL: f"https://{entry_id}.invalid",
            },
        ).add_to_hass(hass)
    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["pool_account"]}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"guided_reuse_entry": "first"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )

    assert result["step_id"] == "ocean"
    source = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == "ocean_mempool_entry_id"
    )
    assert [item["value"] for item in source["options"]] == ["first"]


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_pool_flow_prefills_account_from_validated_miner_firmware(hass) -> None:
    source = MockConfigEntry(
        domain=DOMAIN,
        entry_id="source",
        state=ConfigEntryState.LOADED,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_PROVIDER_INSTANCE_ID: "mempool:source",
        },
    )
    miner = MockConfigEntry(
        domain=DOMAIN,
        entry_id="miner-entry",
        state=ConfigEntryState.LOADED,
        data={
            CONF_PROVIDER_TYPE: "miner",
            CONF_PROVIDER_INSTANCE_ID: "miner:one",
            "miner_id": "miner:one",
        },
    )
    miner.runtime_data = SimpleNamespace(
        coordinator=SimpleNamespace(
            data=SimpleNamespace(
                identity=SimpleNamespace(miner_id="miner:one"),
                pool_configurations=(
                    MinerPoolConfiguration(
                        0, "ocean.xyz", 3334, "account-one.worker-one"
                    ),
                ),
            )
        )
    )
    for entry in (source, miner):
        entry.add_to_hass(hass)

    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["pool_account"]}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )

    account_marker = next(
        marker
        for marker in result["data_schema"].schema
        if marker.schema == "ocean_account_id"
    )
    assert account_marker.default() == "account-one"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_interrupted_setup_resumes_from_new_provider_entry(hass) -> None:
    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["miner"]}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "miner"

    MockConfigEntry(
        domain=DOMAIN,
        state=ConfigEntryState.LOADED,
        unique_id="miner:created",
        data={
            CONF_PROVIDER_TYPE: "miner",
            CONF_PROVIDER_INSTANCE_ID: "miner:created",
            "miner_id": "miner:created",
        },
    ).add_to_hass(hass)
    resumed = await _start_guided_flow(hass)

    assert resumed["step_id"] == "guided_summary"
    assert resumed["description_placeholders"]["completed"] == "1"
    action = next(
        value.config
        for marker, value in resumed["data_schema"].schema.items()
        if marker.schema == CONF_GUIDED_ACTION
    )
    assert "finish" in action["options"]


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_worker_guidance_respects_existing_manual_mapping(hass) -> None:
    source = MockConfigEntry(
        domain=DOMAIN,
        entry_id="source",
        state=ConfigEntryState.LOADED,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_PROVIDER_INSTANCE_ID: "mempool:source",
        },
    )
    miner = MockConfigEntry(
        domain=DOMAIN,
        entry_id="miner-entry",
        state=ConfigEntryState.LOADED,
        data={
            CONF_PROVIDER_TYPE: "miner",
            CONF_PROVIDER_INSTANCE_ID: "miner:one",
            "miner_id": "miner:one",
        },
    )
    ocean = MockConfigEntry(
        domain=DOMAIN,
        entry_id="ocean-entry",
        state=ConfigEntryState.LOADED,
        title="OCEAN account",
        data={
            CONF_PROVIDER_TYPE: "pool_account",
            CONF_PROVIDER_INSTANCE_ID: "ocean:account",
            "ocean_account_id": "account",
        },
    )
    worker = PoolWorkerSnapshot(
        "ocean",
        "account",
        "worker-two",
        observed_at=datetime(2026, 1, 1, tzinfo=UTC),
    )
    ocean.runtime_data = SimpleNamespace(
        account=SimpleNamespace(data=SimpleNamespace(workers=(worker,)))
    )
    for entry in (source, miner, ocean):
        entry.add_to_hass(hass)
    mappings = HomeAssistantWorkerMappingStore(hass)
    await mappings.async_set_manual(
        WorkerMapping(
            "miner:one",
            "ocean",
            "account",
            "worker-one",
            WorkerMappingSource.MANUAL,
        )
    )
    hass.data[DOMAIN] = SimpleNamespace(mappings=mappings)

    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["workers"]}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    assert result["step_id"] == "guided_workers"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "worker_miner_id": "miner:one",
            "guided_worker": "ocean-entry:worker-two",
        },
    )

    assert result["errors"] == {"worker_miner_id": "worker_assignment_conflict"}
    assert mappings.mappings[0].worker_id == "worker-one"


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_discarding_plan_does_not_remove_provider_entries(hass) -> None:
    source = MockConfigEntry(
        domain=DOMAIN,
        state=ConfigEntryState.LOADED,
        data={
            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
            CONF_MEMPOOL_BASE_URL: "https://mempool.invalid",
            CONF_PROVIDER_INSTANCE_ID: "mempool:stable",
        },
    )
    source.add_to_hass(hass)
    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["mempool"]}
    )

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "restart"}
    )

    assert result["step_id"] == "guided_modules"
    assert hass.config_entries.async_entries(DOMAIN) == [source]


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_incomplete_plan_does_not_offer_finish(hass) -> None:
    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["energy"]}
    )
    action = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == CONF_GUIDED_ACTION
    )

    assert result["step_id"] == "guided_summary"
    assert "finish" not in action["options"]
    assert not hass.config_entries.async_entries(DOMAIN)


@pytest.mark.usefixtures("enable_custom_integrations")
@pytest.mark.parametrize("legacy_signature", [False, True])
async def test_guided_setup_collects_validated_data_before_creating_entries(
    hass, monkeypatch, legacy_signature
) -> None:
    base_url = "https://mempool.invalid"

    added_entries = []

    async def validate_prices(_self, _currencies):
        return SimpleNamespace()

    async def capture_add(entry):
        added_entries.append(entry)

    if legacy_signature:
        original_entry = config_entries.ConfigEntry

        def legacy_entry(
            *,
            data,
            discovery_keys,
            domain,
            minor_version,
            options,
            source,
            title,
            unique_id,
            version,
        ):
            kwargs = {
                "data": data,
                "discovery_keys": discovery_keys,
                "domain": domain,
                "minor_version": minor_version,
                "options": options,
                "source": source,
                "title": title,
                "unique_id": unique_id,
                "version": version,
            }
            if "subentries_data" in signature(original_entry).parameters:
                kwargs["subentries_data"] = None
            return original_entry(**kwargs)

        monkeypatch.setattr(config_entries, "ConfigEntry", legacy_entry)

    monkeypatch.setattr(MempoolProvider, "async_get_prices", validate_prices)
    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.config_flow."
        "async_get_clientsession",
        lambda _hass: object(),
    )
    monkeypatch.setattr(hass.config_entries, "async_add", capture_add)
    result = await _start_guided_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_SETUP_MODULES: ["mempool"]}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "continue"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_MEMPOOL_BASE_URL: base_url,
            CONF_MEMPOOL_CURRENCIES: ["USD"],
        },
    )

    assert result["step_id"] == "guided_summary"
    assert not hass.config_entries.async_entries(DOMAIN)
    action = next(
        value.config
        for marker, value in result["data_schema"].schema.items()
        if marker.schema == CONF_GUIDED_ACTION
    )
    assert "finish" in action["options"]

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_GUIDED_ACTION: "finish"}
    )
    assert result["type"].value == "abort"
    assert result["reason"] == "guided_setup_complete"
    assert not hass.config_entries.async_entries(DOMAIN)
    assert len(added_entries) == 1
    assert added_entries[0].data[CONF_PROVIDER_TYPE] == ENTRY_TYPE_MEMPOOL

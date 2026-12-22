"""Bitcoin Home Mining Manager integration."""

from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .adapters import create_adapter
from .adapters.bitcoin import MempoolProvider
from .adapters.bitcoin.base import (
    BitcoinProviderConnectionError,
    BitcoinProviderError,
    BitcoinProviderProtocolError,
    BitcoinProviderTimeoutError,
    BitcoinProviderUnsupportedError,
)
from .adapters.energy import (
    FixedTariffEnergyAdapter,
    HomeAssistantEntityEnergyAdapter,
)
from .adapters.pools import OceanPoolProvider, OceanWorkerProvider
from .const import (
    CONF_ASSIGNMENT_PRIORITY,
    CONF_ASSIGNMENT_SCOPE,
    CONF_ASSIGNMENT_TARGET_ID,
    CONF_ENERGY_MAX_DATA_AGE,
    CONF_ENERGY_MINER_IDS,
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_MEMPOOL_DIFFICULTY_INTERVAL,
    CONF_MEMPOOL_ENABLE_NETWORK,
    CONF_MEMPOOL_NETWORK_INTERVAL,
    CONF_MEMPOOL_PRICE_INTERVAL,
    CONF_MINER_ID,
    CONF_OCEAN_ACCOUNT_ID,
    CONF_OCEAN_ACCOUNT_INTERVAL,
    CONF_OCEAN_BLOCKS_INTERVAL,
    CONF_OCEAN_HISTORY_INTERVAL,
    CONF_OCEAN_INFO_INTERVAL,
    CONF_OCEAN_MEMPOOL_ENTRY_ID,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_PROVIDER_TYPE,
    CONF_SCAN_INTERVAL,
    CONF_TARIFF_CURRENCY,
    CONF_TARIFF_ENABLED,
    CONF_TARIFF_FALLBACK_ENABLED,
    CONF_TARIFF_FALLBACK_PRICE,
    CONF_TARIFF_FIXED_PRICE,
    CONF_TARIFF_FORECAST_ENTITY,
    CONF_TARIFF_ID,
    CONF_TARIFF_NAME,
    CONF_TARIFF_PRICE_ENTITY,
    CONF_TARIFF_TYPE,
    DEFAULT_ENERGY_MAX_DATA_AGE,
    DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL,
    DEFAULT_MEMPOOL_NETWORK_INTERVAL,
    DEFAULT_MEMPOOL_PRICE_INTERVAL,
    DEFAULT_OCEAN_ACCOUNT_INTERVAL,
    DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL,
    DEFAULT_OCEAN_POOL_HISTORY_INTERVAL,
    DEFAULT_OCEAN_POOL_INFO_INTERVAL,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_OCEAN,
    ENTRY_TYPE_POOL_ACCOUNT,
    LEGACY_CONF_ENTRY_TYPE,
    MEMPOOL_CURRENCIES,
)
from .coordinator import MinerDataUpdateCoordinator
from .coordinators import (
    MempoolDifficultyCoordinator,
    MempoolNetworkCoordinator,
    MempoolPricesCoordinator,
    OceanPoolBlocksCoordinator,
    OceanPoolHistoryCoordinator,
    OceanPoolInfoCoordinator,
    OceanWorkersCoordinator,
)
from .coordinators.energy import EnergyCoordinator
from .device_manager import DeviceManager
from .frontend import async_register_frontend
from .models import (
    AssignmentScope,
    MinerConnectionError,
    MinerIdentityConflictError,
    MinerProtocolError,
    MinerTimeoutError,
    PowerMeasurement,
    TariffAssignment,
    TariffProfile,
    TariffSnapshot,
    TariffType,
    WorkerMapping,
    WorkerMappingSource,
    WorkerMappingStatus,
)
from .services.worker_matching import (
    HomeAssistantWorkerMappingStore,
    WorkerMatchClassification,
    match_ocean_pool_configurations,
)
from .websocket_api import (
    async_dashboard_entries_changed,
    async_register_websocket_commands,
)

_LOGGER = logging.getLogger(__name__)

PLATFORMS = (Platform.SENSOR, Platform.BINARY_SENSOR)


@dataclass(slots=True)
class RuntimeData:
    """Typed runtime state for one config entry."""

    coordinator: MinerDataUpdateCoordinator
    device_manager: DeviceManager
    remove_update_listener: Callable[[], None]


@dataclass(slots=True)
class MempoolRuntimeData:
    """Typed runtime state for one Mempool config entry."""

    provider: MempoolProvider
    prices: MempoolPricesCoordinator
    network: MempoolNetworkCoordinator
    difficulty: MempoolDifficultyCoordinator
    provider_instance_id: str
    base_url: str
    remove_update_listener: Callable[[], None]


@dataclass(slots=True)
class OceanRuntimeData:
    """Typed runtime state for one OCEAN pool entry."""

    provider: OceanPoolProvider
    info: OceanPoolInfoCoordinator
    blocks: OceanPoolBlocksCoordinator
    history: OceanPoolHistoryCoordinator
    provider_instance_id: str
    mempool_entry_id: str
    remove_update_listener: Callable[[], None]
    mappings: HomeAssistantWorkerMappingStore
    worker_provider: OceanWorkerProvider | None
    account: OceanWorkersCoordinator | None

    @property
    def pool(self) -> OceanPoolInfoCoordinator:
        """Retain a compatibility alias for the primary pool coordinator."""
        return self.info

    @property
    def pool_info(self) -> OceanPoolInfoCoordinator:
        """Expose the pool-info coordinator by contract name."""
        return self.info

    @property
    def recent_blocks(self) -> OceanPoolBlocksCoordinator:
        """Expose the recent-block coordinator by contract name."""
        return self.blocks

    @property
    def pool_history(self) -> OceanPoolHistoryCoordinator:
        """Expose the weekly-history coordinator by contract name."""
        return self.history


@dataclass(slots=True)
class EnergyRuntimeData:
    """Typed runtime state for one tariff profile entry."""

    coordinator: EnergyCoordinator[TariffSnapshot]
    profile: TariffProfile
    assignment: TariffAssignment
    assignments: tuple[TariffAssignment, ...]
    provider_instance_id: str
    miner_ids: tuple[str, ...]
    hass: HomeAssistant
    power_samples: list[PowerMeasurement]
    remove_update_listener: Callable[[], None]


@dataclass(slots=True)
class IntegrationData:
    """Mutable runtime state scoped to one Home Assistant instance."""

    device_manager: DeviceManager
    entries: dict[
        str, RuntimeData | MempoolRuntimeData | OceanRuntimeData | EnergyRuntimeData
    ]
    mappings: HomeAssistantWorkerMappingStore


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Initialize integration-wide, instance-local storage."""
    if DOMAIN not in hass.data:
        mappings = HomeAssistantWorkerMappingStore(hass)
        await mappings.async_load()
        hass.data[DOMAIN] = IntegrationData(
            device_manager=DeviceManager(), entries={}, mappings=mappings
        )
    async_register_websocket_commands(hass)
    await async_register_frontend(hass)
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Normalize legacy provider data without changing durable identities."""
    if entry.version > 2:
        return False
    if entry.version < 2:
        data = dict(entry.data)
        data.setdefault(
            CONF_PROVIDER_TYPE,
            data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
        )
        hass.config_entries.async_update_entry(
            entry, data=data, version=2, minor_version=1
        )
    return True


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[
        RuntimeData | MempoolRuntimeData | OceanRuntimeData | EnergyRuntimeData
    ],
) -> bool:
    """Set up one miner or independent Mempool provider and its entities."""
    integration: IntegrationData = hass.data[DOMAIN]
    provider_type = _provider_type(entry.data)
    _LOGGER.debug("Setting up %s config entry", provider_type)
    if provider_type == ENTRY_TYPE_ENERGY:
        return await _async_setup_energy_entry(hass, entry, integration)
    if provider_type == ENTRY_TYPE_MEMPOOL:
        return await _async_setup_mempool_entry(hass, entry, integration)
    if _is_pool_account_type(provider_type):
        return await _async_setup_ocean_entry(hass, entry, integration)
    adapter = create_adapter(
        entry.data[CONF_FIRMWARE_FAMILY],
        async_get_clientsession(hass),
        entry.data[CONF_HOST],
    )
    try:
        identity = await adapter.async_probe()
    except (MinerConnectionError, MinerProtocolError, MinerTimeoutError) as err:
        raise ConfigEntryNotReady("miner is not ready") from err
    if identity.miner_id != entry.data[CONF_MINER_ID]:
        raise MinerIdentityConflictError(
            "configured endpoint now identifies another miner"
        )
    integration.device_manager.register(entry.entry_id, entry.data[CONF_HOST], identity)
    coordinator = MinerDataUpdateCoordinator(
        hass,
        adapter,
        identity.miner_id,
        entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL),
    )
    try:
        await coordinator.async_config_entry_first_refresh()
        runtime = RuntimeData(
            coordinator,
            integration.device_manager,
            entry.add_update_listener(async_reload_entry),
        )
        entry.runtime_data = runtime
        integration.entries[entry.entry_id] = runtime
        _LOGGER.debug("Forwarding miner entry to sensor platforms")
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except Exception:
        integration.device_manager.unregister(entry.entry_id)
        integration.entries.pop(entry.entry_id, None)
        await coordinator.async_shutdown()
        raise
    async_dashboard_entries_changed(hass)
    return True


async def async_unload_entry(
    hass: HomeAssistant,
    entry: ConfigEntry[
        RuntimeData | MempoolRuntimeData | OceanRuntimeData | EnergyRuntimeData
    ],
) -> bool:
    """Unload one provider without affecting other config entries."""
    provider_type = _provider_type(entry.data)
    is_mempool = provider_type == ENTRY_TYPE_MEMPOOL
    _LOGGER.debug("Unloading %s config entry", provider_type)
    is_ocean = _is_pool_account_type(provider_type)
    is_energy = provider_type == ENTRY_TYPE_ENERGY
    platforms = (
        PLATFORMS
        if is_ocean
        else (Platform.SENSOR,)
        if is_mempool or is_energy
        else PLATFORMS
    )
    integration: IntegrationData = hass.data[DOMAIN]
    if is_mempool:
        dependents = [
            dependent
            for dependent in hass.config_entries.async_entries(DOMAIN)
            if _is_pool_account_type(_provider_type(dependent.data))
            and dependent.data.get(CONF_OCEAN_MEMPOOL_ENTRY_ID) == entry.entry_id
            and dependent.state is ConfigEntryState.LOADED
        ]
        for dependent in dependents:
            if not await hass.config_entries.async_unload(dependent.entry_id):
                return False
    if not await hass.config_entries.async_unload_platforms(entry, platforms):
        return False
    if is_energy:
        runtime = entry.runtime_data
        assert isinstance(runtime, EnergyRuntimeData)
        integration.entries.pop(entry.entry_id, None)
        await runtime.coordinator.async_shutdown()
        runtime.remove_update_listener()
        async_dashboard_entries_changed(hass)
        return True
    if is_ocean:
        runtime = entry.runtime_data
        assert isinstance(runtime, OceanRuntimeData)
        integration.entries.pop(entry.entry_id, None)
        for coordinator in (
            runtime.info,
            runtime.blocks,
            runtime.history,
            runtime.account,
        ):
            if coordinator is None:
                continue
            await coordinator.async_shutdown()
        await runtime.provider.async_close()
        if runtime.worker_provider is not None:
            await runtime.worker_provider.async_close()
        runtime.remove_update_listener()
        async_dashboard_entries_changed(hass)
        return True
    if is_mempool:
        runtime = entry.runtime_data
        assert isinstance(runtime, MempoolRuntimeData)
        integration.entries.pop(entry.entry_id, None)
        for coordinator in (runtime.prices, runtime.network, runtime.difficulty):
            await coordinator.async_shutdown()
        await runtime.provider.async_close()
        runtime.remove_update_listener()
        async_dashboard_entries_changed(hass)
        return True
    integration.device_manager.unregister(entry.entry_id)
    integration.entries.pop(entry.entry_id, None)
    await entry.runtime_data.coordinator.async_shutdown()
    entry.runtime_data.remove_update_listener()
    async_dashboard_entries_changed(hass)
    return True


async def _async_setup_energy_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    integration: IntegrationData,
) -> bool:
    """Set up one independently managed, read-only tariff profile."""
    config = {**entry.data, **entry.options}
    profile = _tariff_profile(config)
    scope = AssignmentScope(str(config[CONF_ASSIGNMENT_SCOPE]))
    targets = (
        tuple(config.get(CONF_ENERGY_MINER_IDS, ()))
        if scope is AssignmentScope.MINER
        else ()
    )
    if not targets:
        targets = (str(config[CONF_ASSIGNMENT_TARGET_ID]),)
    assignments = tuple(
        TariffAssignment(
            assignment_id=f"{profile.tariff_id}:assignment:{target}",
            tariff_id=profile.tariff_id,
            scope=scope,
            target_id=target,
            priority=int(config.get(CONF_ASSIGNMENT_PRIORITY, 0)),
        )
        for target in targets
    )
    assignment = assignments[0]
    if profile.tariff_type in {TariffType.FIXED, TariffType.ISLAND_FIXED}:
        adapter = FixedTariffEnergyAdapter(profile)
    else:
        adapter = HomeAssistantEntityEnergyAdapter(
            hass,
            profile,
            max_data_age=int(
                config.get(CONF_ENERGY_MAX_DATA_AGE, DEFAULT_ENERGY_MAX_DATA_AGE)
            ),
        )
    coordinator = EnergyCoordinator[TariffSnapshot](
        hass,
        adapter,
        str(config[CONF_PROVIDER_INSTANCE_ID]),
        update_interval=timedelta(minutes=1),
    )
    setup_complete = False
    try:
        await coordinator.async_start()
        runtime = EnergyRuntimeData(
            coordinator=coordinator,
            profile=profile,
            assignment=assignment,
            assignments=assignments,
            provider_instance_id=str(config[CONF_PROVIDER_INSTANCE_ID]),
            miner_ids=tuple(config.get(CONF_ENERGY_MINER_IDS, ())),
            hass=hass,
            power_samples=[],
            remove_update_listener=entry.add_update_listener(async_reload_entry),
        )
        entry.runtime_data = runtime
        integration.entries[entry.entry_id] = runtime
        await hass.config_entries.async_forward_entry_setups(entry, (Platform.SENSOR,))
        setup_complete = True
    finally:
        if not setup_complete:
            integration.entries.pop(entry.entry_id, None)
            await coordinator.async_shutdown()
    async_dashboard_entries_changed(hass)
    return True


def _tariff_profile(config: dict[str, Any]) -> TariffProfile:
    """Deserialize one validated tariff without lossy numeric conversion."""
    fixed_price = config.get(CONF_TARIFF_FIXED_PRICE)
    fallback_price = config.get(CONF_TARIFF_FALLBACK_PRICE)
    return TariffProfile(
        tariff_id=str(config[CONF_TARIFF_ID]),
        name=str(config[CONF_TARIFF_NAME]),
        tariff_type=TariffType(str(config[CONF_TARIFF_TYPE])),
        currency=str(config[CONF_TARIFF_CURRENCY]),
        fixed_price_per_kwh=(
            Decimal(str(fixed_price)) if fixed_price not in (None, "") else None
        ),
        price_entity_id=(
            str(config[CONF_TARIFF_PRICE_ENTITY])
            if config.get(CONF_TARIFF_PRICE_ENTITY)
            else None
        ),
        forecast_entity_id=(
            str(config[CONF_TARIFF_FORECAST_ENTITY])
            if config.get(CONF_TARIFF_FORECAST_ENTITY)
            else None
        ),
        fallback_price_per_kwh=(
            Decimal(str(fallback_price)) if fallback_price not in (None, "") else None
        ),
        fallback_enabled=bool(config.get(CONF_TARIFF_FALLBACK_ENABLED, False)),
        enabled=bool(config.get(CONF_TARIFF_ENABLED, True)),
    )


async def _async_setup_ocean_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    integration: IntegrationData,
) -> bool:
    """Attach OCEAN to the already-loaded selected Mempool provider."""
    mempool_entry_id = entry.data[CONF_OCEAN_MEMPOOL_ENTRY_ID]
    source = integration.entries.get(mempool_entry_id)
    if not isinstance(source, MempoolRuntimeData):
        raise ConfigEntryNotReady("selected Mempool source is not loaded")
    provider = OceanPoolProvider(source.provider)
    provider_id = entry.data[CONF_PROVIDER_INSTANCE_ID]
    info = OceanPoolInfoCoordinator(
        hass,
        provider,
        provider_id,
        entry.options.get(CONF_OCEAN_INFO_INTERVAL, DEFAULT_OCEAN_POOL_INFO_INTERVAL),
    )
    blocks = OceanPoolBlocksCoordinator(
        hass,
        provider,
        provider_id,
        entry.options.get(
            CONF_OCEAN_BLOCKS_INTERVAL, DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL
        ),
    )
    history = OceanPoolHistoryCoordinator(
        hass,
        provider,
        provider_id,
        entry.options.get(
            CONF_OCEAN_HISTORY_INTERVAL, DEFAULT_OCEAN_POOL_HISTORY_INTERVAL
        ),
    )
    account_id = entry.data.get(CONF_OCEAN_ACCOUNT_ID)
    worker_provider: OceanWorkerProvider | None = None
    account: OceanWorkersCoordinator | None = None
    if isinstance(account_id, str) and account_id:
        worker_provider = OceanWorkerProvider(async_get_clientsession(hass))
        account = OceanWorkersCoordinator(
            hass,
            worker_provider,
            provider_id,
            account_id,
            entry.options.get(
                CONF_OCEAN_ACCOUNT_INTERVAL, DEFAULT_OCEAN_ACCOUNT_INTERVAL
            ),
        )
    coordinators = (info, blocks, history, account)
    remove_update_listener: Callable[[], None] | None = None
    setup_complete = False
    try:
        for coordinator in coordinators:
            if coordinator is None:
                continue
            await coordinator.async_config_entry_first_refresh()
        remove_update_listener = entry.add_update_listener(async_reload_entry)
        runtime = OceanRuntimeData(
            provider,
            info,
            blocks,
            history,
            provider_id,
            mempool_entry_id,
            remove_update_listener,
            integration.mappings,
            worker_provider,
            account,
        )
        entry.runtime_data = runtime
        integration.entries[entry.entry_id] = runtime
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
        if account is not None:
            await _async_sync_ocean_worker_mappings(hass, integration, runtime, entry)
            entry.async_on_unload(
                account.async_add_listener(
                    lambda: hass.async_create_task(
                        _async_sync_ocean_worker_mappings(
                            hass, integration, runtime, entry
                        ),
                        f"{DOMAIN} worker mapping {entry.entry_id}",
                    )
                )
            )
        setup_complete = True
    finally:
        if not setup_complete:
            integration.entries.pop(entry.entry_id, None)
            for coordinator in coordinators:
                if coordinator is None:
                    continue
                await coordinator.async_shutdown()
            await provider.async_close()
            if worker_provider is not None:
                await worker_provider.async_close()
            if remove_update_listener is not None:
                remove_update_listener()
    async_dashboard_entries_changed(hass)
    return True


async def _async_setup_mempool_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    integration: IntegrationData,
) -> bool:
    """Set up independently polled coordinators sharing one cache."""
    provider = MempoolProvider(
        async_get_clientsession(hass), entry.data[CONF_MEMPOOL_BASE_URL]
    )
    provider_id = entry.data[CONF_PROVIDER_INSTANCE_ID]
    currencies = tuple(entry.options.get(CONF_MEMPOOL_CURRENCIES, MEMPOOL_CURRENCIES))
    prices = MempoolPricesCoordinator(
        hass,
        provider,
        currencies,
        provider_id,
        entry.options.get(CONF_MEMPOOL_PRICE_INTERVAL, DEFAULT_MEMPOOL_PRICE_INTERVAL),
    )
    network = MempoolNetworkCoordinator(
        hass,
        provider,
        provider_id,
        entry.options.get(
            CONF_MEMPOOL_NETWORK_INTERVAL, DEFAULT_MEMPOOL_NETWORK_INTERVAL
        ),
    )
    difficulty = MempoolDifficultyCoordinator(
        hass,
        provider,
        provider_id,
        entry.options.get(
            CONF_MEMPOOL_DIFFICULTY_INTERVAL, DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL
        ),
    )
    setup_complete = False
    remove_update_listener: Callable[[], None] | None = None
    try:
        _LOGGER.debug("Initializing Mempool coordinators")
        await _async_initialize_mempool_coordinator(prices, required=True)
        if entry.options.get(CONF_MEMPOOL_ENABLE_NETWORK, True):
            await _async_initialize_mempool_coordinator(network, required=False)
            await _async_initialize_mempool_coordinator(difficulty, required=False)
        remove_update_listener = entry.add_update_listener(async_reload_entry)
        runtime = MempoolRuntimeData(
            provider,
            prices,
            network,
            difficulty,
            provider_id,
            entry.data[CONF_MEMPOOL_BASE_URL],
            remove_update_listener,
        )
        entry.runtime_data = runtime
        integration.entries[entry.entry_id] = runtime
        _LOGGER.debug("Forwarding Mempool entry to sensor platform")
        await hass.config_entries.async_forward_entry_setups(entry, (Platform.SENSOR,))
        setup_complete = True
        await _async_setup_ocean_dependents(hass, entry)
    finally:
        if not setup_complete:
            _LOGGER.debug("Mempool config entry setup did not complete")
            integration.entries.pop(entry.entry_id, None)
            for coordinator in (prices, network, difficulty):
                await coordinator.async_shutdown()
            await provider.async_close()
            if remove_update_listener is not None:
                remove_update_listener()
    async_dashboard_entries_changed(hass)
    return True


async def _async_initialize_mempool_coordinator(
    coordinator: (
        MempoolPricesCoordinator
        | MempoolNetworkCoordinator
        | MempoolDifficultyCoordinator
    ),
    *,
    required: bool,
) -> None:
    """Keep deterministic and optional provider failures from retry loops."""
    try:
        await coordinator.async_config_entry_first_refresh()
    except ConfigEntryNotReady as err:
        cause: BaseException | None = err.__cause__
        provider_error: BitcoinProviderError | None = None
        while cause is not None:
            if isinstance(cause, BitcoinProviderError):
                provider_error = cause
                break
            cause = cause.__cause__
        classified_error = provider_error or err
        deterministic = isinstance(
            classified_error,
            (BitcoinProviderProtocolError, BitcoinProviderUnsupportedError),
        )
        transient = isinstance(
            classified_error,
            (BitcoinProviderConnectionError, BitcoinProviderTimeoutError),
        )
        _LOGGER.debug(
            "Mempool initialization failed provider=mempool coordinator=%s "
            "error=%s parser=%s retry=%s",
            coordinator.name,
            type(classified_error).__name__,
            type(classified_error).__name__ if deterministic else "not_applicable",
            required and transient,
        )
        if required and not deterministic:
            raise
        coordinator.logger.debug(
            "Provider coordinator remains unavailable until a later refresh"
        )


async def _async_sync_ocean_worker_mappings(
    hass: HomeAssistant,
    integration: IntegrationData,
    runtime: OceanRuntimeData,
    entry: ConfigEntry,
) -> None:
    """Reconcile configured miner pool users with one successful OCEAN update."""
    if runtime.account is None or runtime.account.data is None:
        return
    account_id = entry.data.get(CONF_OCEAN_ACCOUNT_ID)
    if not isinstance(account_id, str) or not account_id:
        return
    workers = runtime.account.data.workers
    mappings = runtime.mappings.mappings
    proposals: dict[str, list[WorkerMapping]] = {}
    loaded_miner_ids: set[str] = set()
    matched_miner_ids: set[str] = set()
    conflict_miner_ids: set[str] = set()
    reserved_workers = {
        mapping.worker_id
        for mapping in mappings
        if mapping.pool_id == "ocean"
        and mapping.account_id == account_id
        and mapping.source is WorkerMappingSource.MANUAL
    }
    for miner_runtime in integration.entries.values():
        if not isinstance(miner_runtime, RuntimeData):
            continue
        snapshot = miner_runtime.coordinator.data
        if snapshot is None:
            continue
        loaded_miner_ids.add(snapshot.identity.miner_id)
        if any(
            mapping.miner_id == snapshot.identity.miner_id
            and mapping.pool_id == "ocean"
            and mapping.account_id == account_id
            and mapping.mapping_source is WorkerMappingSource.MANUAL
            for mapping in mappings
        ):
            continue
        result = match_ocean_pool_configurations(
            snapshot.identity.miner_id,
            snapshot.pool_configurations,
            workers,
            account_id,
        )
        if (
            result.classification is WorkerMatchClassification.MATCHED
            and result.mapping is not None
            and result.mapping.worker_id not in reserved_workers
        ):
            proposals.setdefault(result.mapping.worker_id, []).append(result.mapping)
    for candidates in proposals.values():
        if len(candidates) != 1:
            for candidate in candidates:
                conflict = WorkerMapping(
                    miner_id=candidate.miner_id,
                    pool_id=candidate.pool_id,
                    account_id=candidate.account_id,
                    worker_id=candidate.worker_id,
                    mapping_source=WorkerMappingSource.AUTOMATIC,
                    created_at=candidate.created_at,
                    validated_at=datetime.now(UTC),
                    mapping_status=WorkerMappingStatus.CONFLICT,
                    conflict_reason="multiple miners identify the same worker",
                )
                await runtime.mappings.async_set_automatic(conflict)
                conflict_miner_ids.add(conflict.miner_id)
            continue
        mapping = candidates[0]
        await runtime.mappings.async_set_automatic(mapping)
        matched_miner_ids.add(mapping.miner_id)
    await runtime.mappings.async_reconcile_automatic(
        "ocean",
        account_id,
        {worker.worker_id for worker in workers},
        loaded_miner_ids - matched_miner_ids - conflict_miner_ids,
    )


async def async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Apply changed options by cleanly reloading one miner."""
    await hass.config_entries.async_reload(entry.entry_id)


def _provider_type(data: dict[str, Any]) -> str:
    """Read the provider type while retaining legacy entry compatibility."""
    return data.get(
        CONF_PROVIDER_TYPE,
        data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
    )


async def _async_setup_ocean_dependents(
    hass: HomeAssistant, mempool_entry: ConfigEntry
) -> None:
    """Load dependent pool accounts after their shared source is ready."""
    for dependent in hass.config_entries.async_entries(DOMAIN):
        if (
            not _is_pool_account_type(_provider_type(dependent.data))
            or dependent.data.get(CONF_OCEAN_MEMPOOL_ENTRY_ID) != mempool_entry.entry_id
            or dependent.state is not ConfigEntryState.NOT_LOADED
        ):
            continue
        loaded = await hass.config_entries.async_setup(dependent.entry_id)
        if not loaded:
            _LOGGER.debug(
                "OCEAN dependent %s did not load with Mempool source %s",
                dependent.entry_id,
                mempool_entry.entry_id,
            )

    for dependent in hass.config_entries.async_entries(DOMAIN):
        if (
            not _is_pool_account_type(_provider_type(dependent.data))
            or dependent.data.get(CONF_OCEAN_MEMPOOL_ENTRY_ID) != mempool_entry.entry_id
            or dependent.state
            not in (ConfigEntryState.SETUP_RETRY, ConfigEntryState.SETUP_ERROR)
        ):
            continue
        loaded = await hass.config_entries.async_reload(dependent.entry_id)
        if not loaded:
            _LOGGER.debug(
                "OCEAN dependent %s remained unavailable with Mempool source %s",
                dependent.entry_id,
                mempool_entry.entry_id,
            )


def _is_pool_account_type(provider_type: str) -> bool:
    """Recognize persisted pool accounts and legacy OCEAN entries."""
    return provider_type in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN)

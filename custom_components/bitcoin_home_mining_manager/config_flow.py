"""UI configuration for Bitcoin Home Mining Manager."""

from __future__ import annotations

import logging
from decimal import Decimal, InvalidOperation
from hashlib import sha256
from inspect import signature
from types import MappingProxyType, SimpleNamespace
from typing import Any
from urllib.parse import urlsplit

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .adapters import AxeOSAdapter
from .adapters.bitcoin import MempoolProvider, normalize_base_url
from .adapters.bitcoin.base import BitcoinProviderError
from .adapters.pools import OceanWorkerProvider
from .adapters.pools.base import MiningPoolProviderError
from .const import (
    CONF_ASSIGNMENT_PRIORITY,
    CONF_ASSIGNMENT_SCOPE,
    CONF_ASSIGNMENT_TARGET_ID,
    CONF_COMPLETE_CONFIRM,
    CONF_ENERGY_MAX_DATA_AGE,
    CONF_ENERGY_MINER_IDS,
    CONF_ENERGY_SITE_ID,
    CONF_FIRMWARE_FAMILY,
    CONF_GUIDED_ACTION,
    CONF_GUIDED_REUSE_ENTRY,
    CONF_GUIDED_WORKER,
    CONF_HOST,
    CONF_IDENTITY_SOURCE,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_MEMPOOL_DIFFICULTY_INTERVAL,
    CONF_MEMPOOL_ENABLE_NETWORK,
    CONF_MEMPOOL_NETWORK_INTERVAL,
    CONF_MEMPOOL_PRICE_INTERVAL,
    CONF_MINER_DISCOVERY_NETWORK,
    CONF_MINER_ID,
    CONF_MINER_METHOD,
    CONF_MODEL,
    CONF_OCEAN_ACCOUNT_ID,
    CONF_OCEAN_ACCOUNT_INTERVAL,
    CONF_OCEAN_BLOCKS_INTERVAL,
    CONF_OCEAN_HISTORY_INTERVAL,
    CONF_OCEAN_INFO_INTERVAL,
    CONF_OCEAN_MEMPOOL_ENTRY_ID,
    CONF_PROVIDER_INSTANCE_ID,
    CONF_PROVIDER_TYPE,
    CONF_SCAN_INTERVAL,
    CONF_SETUP_MODULES,
    CONF_STABLE_HARDWARE_ID,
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
    CONF_WORKER_ID,
    CONF_WORKER_MINER_ID,
    DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL,
    DEFAULT_MEMPOOL_NETWORK_INTERVAL,
    DEFAULT_MEMPOOL_PRICE_INTERVAL,
    DEFAULT_OCEAN_ACCOUNT_INTERVAL,
    DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL,
    DEFAULT_OCEAN_POOL_HISTORY_INTERVAL,
    DEFAULT_OCEAN_POOL_INFO_INTERVAL,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    ENERGY_TARIFF_TYPES,
    ENTRY_TYPE_COMPLETE,
    ENTRY_TYPE_ENERGY,
    ENTRY_TYPE_MEMPOOL,
    ENTRY_TYPE_MINER,
    ENTRY_TYPE_OCEAN,
    ENTRY_TYPE_POOL_ACCOUNT,
    LEGACY_CONF_ENTRY_TYPE,
    MAX_OCEAN_ACCOUNT_INTERVAL,
    MAX_OCEAN_POOL_INTERVAL,
    MAX_SCAN_INTERVAL,
    MEMPOOL_CURRENCIES,
    MIN_OCEAN_POOL_INTERVAL,
    MIN_SCAN_INTERVAL,
    MINER_METHOD_DISCOVERY,
    MINER_METHOD_MANUAL,
    SETUP_MODULE_ENERGY,
    SETUP_MODULE_MEMPOOL,
    SETUP_MODULE_MINER,
    SETUP_MODULE_POOL_ACCOUNT,
    SETUP_MODULE_WORKERS,
    TARIFF_TYPE_DYNAMIC_INTERVALS,
    TARIFF_TYPE_FIXED,
    TARIFF_TYPE_ISLAND_FIXED,
)
from .discovery import (
    MinerDiscoveryResult,
    async_discover_miners,
    async_suggest_local_network,
    normalize_discovery_network,
)
from .models import (
    MinerConnectionError,
    MinerIdentity,
    MinerIdentityConflictError,
    MinerProtocolError,
    MinerTimeoutError,
    MinerUnsupportedFirmwareError,
    WorkerMapping,
    WorkerMappingSource,
)
from .models.setup_plan import SetupModule, SetupPlan, SetupStepStatus
from .services.setup_inventory import inventory_entries
from .services.setup_planner import (
    add_miner_step,
    create_setup_plan,
    mark_step_completed,
    mark_step_in_progress,
    mark_step_skipped,
    reconcile_setup_plan,
    select_existing_entry,
)
from .services.setup_resume import SetupPlanStore
from .services.worker_matching import parse_ocean_pool_username

_LOGGER = logging.getLogger(__name__)

PROVIDER_SCHEMA = vol.Schema(
    {
        vol.Required(
            CONF_PROVIDER_TYPE, default=ENTRY_TYPE_COMPLETE
        ): selector.SelectSelector(
            {
                "options": [
                    ENTRY_TYPE_COMPLETE,
                    ENTRY_TYPE_MINER,
                    ENTRY_TYPE_MEMPOOL,
                    ENTRY_TYPE_POOL_ACCOUNT,
                    ENTRY_TYPE_ENERGY,
                ],
                "mode": "dropdown",
                "translation_key": "provider_type",
            }
        )
    }
)

MINER_METHOD_SCHEMA = vol.Schema(
    {
        vol.Required(
            CONF_MINER_METHOD, default=MINER_METHOD_MANUAL
        ): selector.SelectSelector(
            {
                "options": [
                    MINER_METHOD_DISCOVERY,
                    MINER_METHOD_MANUAL,
                ],
                "mode": "dropdown",
                "translation_key": "miner_method",
            }
        )
    }
)


def _mempool_schema(user_input: dict[str, Any] | None = None) -> vol.Schema:
    """Build a Mempool form while retaining values after validation errors."""
    values = user_input or {}
    return vol.Schema(
        {
            vol.Required(
                CONF_MEMPOOL_BASE_URL,
                default=values.get(CONF_MEMPOOL_BASE_URL, "https://mempool.space"),
            ): selector.TextSelector(),
            vol.Required(
                CONF_MEMPOOL_CURRENCIES,
                default=values.get(CONF_MEMPOOL_CURRENCIES, list(MEMPOOL_CURRENCIES)),
            ): vol.All(cv.multi_select(MEMPOOL_CURRENCIES), vol.Length(min=1)),
        }
    )


def _validate_energy_source(
    hass: HomeAssistant, user_input: dict[str, Any], tariff_type: str
) -> tuple[dict[str, Any], dict[str, str]]:
    """Validate and normalize one tariff source configuration."""
    errors: dict[str, str] = {}
    validated = dict(user_input)
    fixed = tariff_type in (TARIFF_TYPE_FIXED, TARIFF_TYPE_ISLAND_FIXED)
    if fixed:
        try:
            price = Decimal(str(user_input[CONF_TARIFF_FIXED_PRICE]))
        except (InvalidOperation, KeyError, TypeError, ValueError):
            errors[CONF_TARIFF_FIXED_PRICE] = "invalid_price"
        else:
            if not price.is_finite():
                errors[CONF_TARIFF_FIXED_PRICE] = "invalid_price"
            else:
                validated[CONF_TARIFF_FIXED_PRICE] = str(price)
    else:
        entity_id = str(user_input.get(CONF_TARIFF_PRICE_ENTITY) or "")
        state = hass.states.get(entity_id)
        if state is None or state.state in ("unknown", "unavailable"):
            errors[CONF_TARIFF_PRICE_ENTITY] = "energy_entity_unavailable"
        elif tariff_type == TARIFF_TYPE_DYNAMIC_INTERVALS:
            intervals = (
                state.attributes.get("prices")
                or state.attributes.get("intervals")
                or state.attributes.get("forecast")
            )
            if not isinstance(intervals, list) or not intervals:
                errors[CONF_TARIFF_PRICE_ENTITY] = "invalid_interval_entity"
        else:
            try:
                price = Decimal(state.state)
            except InvalidOperation:
                errors[CONF_TARIFF_PRICE_ENTITY] = "invalid_price"
            else:
                if not price.is_finite():
                    errors[CONF_TARIFF_PRICE_ENTITY] = "invalid_price"
        forecast_id = str(user_input.get(CONF_TARIFF_FORECAST_ENTITY) or "")
        if forecast_id:
            forecast = hass.states.get(forecast_id)
            if forecast is None or forecast.state in ("unknown", "unavailable"):
                errors[CONF_TARIFF_FORECAST_ENTITY] = "energy_entity_unavailable"
    fallback_enabled = bool(user_input.get(CONF_TARIFF_FALLBACK_ENABLED))
    fallback = user_input.get(CONF_TARIFF_FALLBACK_PRICE)
    if fallback not in (None, ""):
        try:
            fallback_value = Decimal(str(fallback))
        except (InvalidOperation, TypeError, ValueError):
            errors[CONF_TARIFF_FALLBACK_PRICE] = "invalid_price"
        else:
            if not fallback_value.is_finite():
                errors[CONF_TARIFF_FALLBACK_PRICE] = "invalid_price"
            else:
                validated[CONF_TARIFF_FALLBACK_PRICE] = str(fallback_value)
    elif fallback_enabled:
        errors[CONF_TARIFF_FALLBACK_PRICE] = "fallback_price_required"
    try:
        max_age = int(user_input[CONF_ENERGY_MAX_DATA_AGE])
    except (KeyError, TypeError, ValueError):
        errors[CONF_ENERGY_MAX_DATA_AGE] = "invalid_max_data_age"
    else:
        if not 1 <= max_age <= 86_400:
            errors[CONF_ENERGY_MAX_DATA_AGE] = "invalid_max_data_age"
        else:
            validated[CONF_ENERGY_MAX_DATA_AGE] = max_age
    return validated, errors


def _validate_energy_assignment(
    hass: HomeAssistant,
    user_input: dict[str, Any],
    additional_miner_ids: set[str] | None = None,
) -> tuple[dict[str, Any], dict[str, str]]:
    """Normalize one deterministic tariff assignment."""
    errors: dict[str, str] = {}
    validated = dict(user_input)
    scope = str(user_input[CONF_ASSIGNMENT_SCOPE])
    target = str(user_input.get(CONF_ASSIGNMENT_TARGET_ID) or "").strip()
    miners = list(dict.fromkeys(user_input.get(CONF_ENERGY_MINER_IDS, ())))
    site_id = str(user_input.get(CONF_ENERGY_SITE_ID) or "").strip()
    if scope == "global":
        target = "global"
        miners = []
    elif scope == "site":
        target = site_id or target
        if not target:
            errors[CONF_ENERGY_SITE_ID] = "missing_assignment_target"
        site_id = target
    elif scope == "miner":
        configured = {
            entry.data[CONF_MINER_ID]
            for entry in hass.config_entries.async_entries(DOMAIN)
            if _provider_type(entry.data) == ENTRY_TYPE_MINER
            and isinstance(entry.data.get(CONF_MINER_ID), str)
        }
        configured.update(additional_miner_ids or ())
        if not miners and target:
            miners = [target]
        if not miners:
            errors[CONF_ENERGY_MINER_IDS] = "missing_assignment_target"
        elif any(miner_id not in configured for miner_id in miners):
            errors[CONF_ENERGY_MINER_IDS] = "unknown_miner"
        else:
            miners.sort()
            target = ",".join(miners)
    elif not target:
        errors[CONF_ASSIGNMENT_TARGET_ID] = "missing_assignment_target"
    validated[CONF_ASSIGNMENT_TARGET_ID] = target
    validated[CONF_ENERGY_MINER_IDS] = miners
    if site_id:
        validated[CONF_ENERGY_SITE_ID] = site_id
    return validated, errors


class BitcoinMiningConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle UI setup and host reconfiguration."""

    VERSION = 2
    MINOR_VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Select which independent provider type to configure."""
        if user_input is not None:
            provider_type = _provider_type(user_input)
            _LOGGER.debug("Selected setup path: %s", provider_type)
            if provider_type == ENTRY_TYPE_MEMPOOL:
                return await self.async_step_mempool()
            if provider_type == ENTRY_TYPE_COMPLETE:
                return await self.async_step_guided_setup()
            if provider_type == ENTRY_TYPE_ENERGY:
                return await self.async_step_energy()
            if provider_type in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN):
                return await self.async_step_ocean()
            return await self.async_step_miner()
        return self.async_show_form(step_id="user", data_schema=PROVIDER_SCHEMA)

    async def async_step_guided_setup(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Resume a persisted plan or select modules for a new plan."""
        store = SetupPlanStore(self.hass)
        plan = await store.async_load()
        if plan is None:
            return await self.async_step_guided_modules(user_input)
        reconciled = reconcile_setup_plan(plan, inventory_entries(self.hass))
        await store.async_save(reconciled)
        self._guided_plan = reconciled
        return await self.async_step_guided_summary()

    async def async_step_guided_modules(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Persist only module choices and derive a sanitized setup plan."""
        errors: dict[str, str] = {}
        if user_input is not None:
            selected = tuple(
                SetupModule(module) for module in user_input[CONF_SETUP_MODULES]
            )
            if selected:
                plan = create_setup_plan(selected, inventory_entries(self.hass))
                self._guided_pending_entries = {}
                await SetupPlanStore(self.hass).async_save(plan)
                self._guided_plan = plan
                return await self.async_step_guided_summary()
            errors["base"] = "no_components"
        return self.async_show_form(
            step_id="guided_modules",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_SETUP_MODULES,
                        default=[module.value for module in SetupModule],
                    ): selector.SelectSelector(
                        {
                            "options": [
                                SETUP_MODULE_MEMPOOL,
                                SETUP_MODULE_MINER,
                                SETUP_MODULE_POOL_ACCOUNT,
                                SETUP_MODULE_WORKERS,
                                SETUP_MODULE_ENERGY,
                            ],
                            "multiple": True,
                            "mode": "list",
                            "translation_key": "setup_module",
                        }
                    )
                }
            ),
            errors=errors,
        )

    async def async_step_guided_summary(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Show reconciled progress and safely route the next one-entry action."""
        plan: SetupPlan = self._guided_plan
        step = self._next_guided_step()
        errors: dict[str, str] = {}
        if user_input is not None:
            action = user_input[CONF_GUIDED_ACTION]
            if action == "restart":
                await SetupPlanStore(self.hass).async_clear()
                self._guided_pending_entries = {}
                return await self.async_step_guided_modules()
            if action == "finish":
                if step is not None:
                    errors["base"] = "guided_incomplete"
                else:
                    await self._async_finalize_guided_entries()
                    await SetupPlanStore(self.hass).async_clear()
                    return self.async_abort(reason="guided_setup_complete")
            elif action == "add_miner":
                plan = add_miner_step(plan, inventory_entries(self.hass))
                self._guided_plan = plan
                await SetupPlanStore(self.hass).async_save(plan)
                step = self._next_guided_step()
            if action in ("continue", "add_miner") and step is not None and not errors:
                if step.action == "select_existing":
                    return await self.async_step_guided_reuse()
                if step.status is SetupStepStatus.BLOCKED:
                    errors["base"] = "guided_blocked"
                else:
                    plan = mark_step_in_progress(plan, step.step_id)
                    self._guided_plan = plan
                    await SetupPlanStore(self.hass).async_save(plan)
                    self._guided_active_step_id = step.step_id
                    return await self._async_route_guided_step(step.provider_type)
        completed = len(getattr(self, "_guided_pending_entries", {})) + sum(
            item.status
            in (
                SetupStepStatus.COMPLETED,
                SetupStepStatus.REUSED,
                SetupStepStatus.SKIPPED,
            )
            for item in plan.steps
        )
        actions = ["continue"]
        if step is None:
            actions = ["finish"]
            if SetupModule.MINER in plan.selected_modules:
                actions.insert(0, "add_miner")
        actions.append("restart")
        return self.async_show_form(
            step_id="guided_summary",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_GUIDED_ACTION): selector.SelectSelector(
                        {
                            "options": actions,
                            "mode": "list",
                            "translation_key": "guided_action",
                        }
                    )
                }
            ),
            errors=errors,
            description_placeholders={
                "completed": str(completed),
                "total": str(len(plan.steps)),
                "next": self._guided_step_label(step) if step else "complete",
                "status": str(plan.completion_status),
            },
        )

    def _next_guided_step(self):
        """Return the first plan step not collected in this flow."""
        pending = getattr(self, "_guided_pending_entries", {})
        return next(
            (
                step
                for step in self._guided_plan.steps
                if step.status
                not in (
                    SetupStepStatus.COMPLETED,
                    SetupStepStatus.REUSED,
                    SetupStepStatus.SKIPPED,
                )
                and step.step_id not in pending
            ),
            None,
        )

    async def async_step_guided_reuse(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Require an explicit choice when several existing sources are suitable."""
        plan = self._guided_plan
        step = self._next_guided_step()
        if step is None or step.action != "select_existing":
            return await self.async_step_guided_summary()
        entries = {
            entry.entry_id: entry
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if entry.entry_id in step.candidate_entry_ids
        }
        if user_input is not None:
            selected = str(user_input[CONF_GUIDED_REUSE_ENTRY])
            if selected in entries:
                plan = select_existing_entry(plan, step.step_id, selected)
                self._guided_plan = plan
                await SetupPlanStore(self.hass).async_save(plan)
                return await self.async_step_guided_summary()
            return await self.async_step_guided_reuse()
        return self.async_show_form(
            step_id="guided_reuse",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_GUIDED_REUSE_ENTRY): selector.SelectSelector(
                        {
                            "options": [
                                {
                                    "value": entry.entry_id,
                                    "label": entry.title or entry.entry_id,
                                }
                                for entry in entries.values()
                            ],
                            "mode": "dropdown",
                        }
                    )
                }
            ),
        )

    async def async_step_guided_workers(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Explicitly confirm one available miner/worker mapping."""
        errors: dict[str, str] = {}
        integration = self.hass.data.get(DOMAIN)
        miners = [
            {
                "value": entry.data[CONF_MINER_ID],
                "label": entry.title or entry.data[CONF_MINER_ID],
            }
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if _provider_type(entry.data) == ENTRY_TYPE_MINER
            and isinstance(entry.data.get(CONF_MINER_ID), str)
        ]
        choices: dict[str, tuple[str, str, str]] = {}
        worker_options: list[dict[str, str]] = []
        required_pool_entry_id = self._guided_dependency_entry_id(
            ENTRY_TYPE_POOL_ACCOUNT
        )
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            if (
                not _is_pool_account_type(_provider_type(entry.data))
                or required_pool_entry_id is not None
                and entry.entry_id != required_pool_entry_id
            ):
                continue
            runtime = getattr(entry, "runtime_data", None)
            account = getattr(runtime, "account", None)
            if account is None or account.data is None:
                continue
            for worker in account.data.workers:
                key = f"{entry.entry_id}:{worker.worker_id}"
                choices[key] = (
                    entry.data[CONF_OCEAN_ACCOUNT_ID],
                    worker.worker_id,
                    entry.entry_id,
                )
                worker_options.append(
                    {
                        "value": key,
                        "label": f"{worker.worker_id} ({entry.title})",
                    }
                )
        detected = [
            (miner_id, choice)
            for detected_account, detected_worker, miner_id in (
                self._detected_ocean_identities()
            )
            for choice, (account_id, worker_id, _entry_id) in choices.items()
            if account_id == detected_account
            and worker_id
            in {
                detected_worker,
                f"{detected_account}.{detected_worker}",
            }
        ]
        default_miner = (
            detected[0][0]
            if len(detected) == 1
            else str(user_input.get(CONF_WORKER_MINER_ID) or "")
            if user_input is not None
            else None
        )
        default_worker = (
            detected[0][1]
            if len(detected) == 1
            else str(user_input.get(CONF_GUIDED_WORKER) or "")
            if user_input is not None
            else None
        )
        if user_input is not None:
            miner_id = str(user_input.get(CONF_WORKER_MINER_ID) or "")
            worker_choice = str(user_input.get(CONF_GUIDED_WORKER) or "")
            if not miner_id and not worker_choice:
                plan = mark_step_skipped(
                    self._guided_plan, self._active_guided_step_id()
                )
                self._guided_plan = plan
                await SetupPlanStore(self.hass).async_save(plan)
                return await self.async_step_guided_summary()
            if not miner_id:
                errors[CONF_WORKER_MINER_ID] = "incomplete_worker_mapping"
            elif not worker_choice or worker_choice not in choices:
                errors[CONF_GUIDED_WORKER] = "incomplete_worker_mapping"
            elif integration is None:
                errors["base"] = "worker_assignment_unavailable"
            elif not errors:
                account_id, worker_id, _entry_id = choices[worker_choice]
                conflict = next(
                    (
                        mapping
                        for mapping in integration.mappings.mappings
                        if mapping.pool_id == "ocean"
                        and mapping.account_id == account_id
                        and mapping.worker_id == worker_id
                        and mapping.miner_id != miner_id
                        and mapping.source is WorkerMappingSource.MANUAL
                    ),
                    None,
                )
                if conflict is not None:
                    errors[CONF_GUIDED_WORKER] = "worker_already_assigned"
                elif any(
                    mapping.miner_id == miner_id
                    and mapping.pool_id == "ocean"
                    and mapping.account_id == account_id
                    and mapping.worker_id != worker_id
                    and mapping.source is WorkerMappingSource.MANUAL
                    for mapping in integration.mappings.mappings
                ):
                    errors[CONF_WORKER_MINER_ID] = "worker_assignment_conflict"
                else:
                    await integration.mappings.async_set_manual(
                        WorkerMapping(
                            miner_id,
                            "ocean",
                            account_id,
                            worker_id,
                            WorkerMappingSource.MANUAL,
                        ),
                        replace=True,
                    )
                    plan = mark_step_completed(
                        self._guided_plan,
                        self._active_guided_step_id(),
                    )
                    self._guided_plan = plan
                    await SetupPlanStore(self.hass).async_save(plan)
                    return await self.async_step_guided_summary()
        return self.async_show_form(
            step_id="guided_workers",
            data_schema=vol.Schema(
                {
                    (
                        vol.Optional(CONF_WORKER_MINER_ID)
                        if default_miner is None
                        else vol.Optional(CONF_WORKER_MINER_ID, default=default_miner)
                    ): selector.SelectSelector({"options": miners, "mode": "dropdown"}),
                    (
                        vol.Optional(CONF_GUIDED_WORKER)
                        if default_worker is None
                        else vol.Optional(CONF_GUIDED_WORKER, default=default_worker)
                    ): selector.SelectSelector(
                        {"options": worker_options, "mode": "dropdown"}
                    ),
                }
            ),
            errors=errors,
            description_placeholders={
                "available": str(len(worker_options)),
                "miners": str(len(miners)),
            },
        )

    async def _async_create_provider_entry(
        self,
        *,
        title: str,
        data: dict[str, Any],
        options: dict[str, Any] | None = None,
    ) -> FlowResult:
        """Defer a validated guided entry until final confirmation."""
        plan = getattr(self, "_guided_plan", None)
        step_id = self._active_guided_step_id() if plan is not None else None
        if step_id is None:
            return self.async_create_entry(
                title=title, data=data, options=options or {}
            )
        pending = getattr(self, "_guided_pending_entries", None)
        if pending is None:
            pending = {}
            self._guided_pending_entries = pending
        pending[step_id] = {
            "title": title,
            "data": data,
            "options": options or {},
        }
        return await self.async_step_guided_summary()

    def _active_guided_step_id(self) -> str:
        """Return the step currently collecting data in this flow."""
        step_id = getattr(
            self,
            "_guided_active_step_id",
            getattr(self._guided_plan, "current_step_id", None),
        )
        if step_id is None:
            raise RuntimeError("guided setup has no active step")
        return step_id

    async def _async_finalize_guided_entries(self) -> None:
        """Create all collected entries in dependency order."""
        pending = getattr(self, "_guided_pending_entries", {})
        if not pending:
            return
        created: dict[str, str] = {}
        provider_order = {
            ENTRY_TYPE_MEMPOOL: 0,
            ENTRY_TYPE_MINER: 1,
            ENTRY_TYPE_POOL_ACCOUNT: 2,
            ENTRY_TYPE_ENERGY: 3,
            "workers": 4,
        }
        ordered = sorted(
            pending.items(),
            key=lambda item: provider_order[
                item[1]["data"].get(CONF_PROVIDER_TYPE, "workers")
            ],
        )
        for _step_id, value in ordered:
            data = dict(value["data"])
            if data.get(CONF_PROVIDER_TYPE) == ENTRY_TYPE_POOL_ACCOUNT:
                pending_source = data.get(CONF_OCEAN_MEMPOOL_ENTRY_ID)
                if pending_source in created:
                    data[CONF_OCEAN_MEMPOOL_ENTRY_ID] = created[pending_source]
            entry_args = {
                "data": data,
                "discovery_keys": MappingProxyType({}),
                "domain": DOMAIN,
                "minor_version": 1,
                "options": value["options"],
                "source": config_entries.SOURCE_USER,
                "title": value["title"],
                "unique_id": data.get(
                    CONF_PROVIDER_INSTANCE_ID, data.get(CONF_MINER_ID)
                ),
                "version": 2,
            }
            if "subentries_data" in signature(config_entries.ConfigEntry).parameters:
                entry_args["subentries_data"] = None
            entry = config_entries.ConfigEntry(**entry_args)
            await self.hass.config_entries.async_add(entry)
            if data.get(CONF_PROVIDER_TYPE) == ENTRY_TYPE_MEMPOOL:
                created["__guided_pending_mempool__"] = entry.entry_id

    async def _async_route_guided_step(self, provider_type: str) -> FlowResult:
        """Hand one plan step to its existing validated provider path."""
        if provider_type == "workers" and any(
            item["data"].get(CONF_PROVIDER_TYPE) == ENTRY_TYPE_POOL_ACCOUNT
            for item in getattr(self, "_guided_pending_entries", {}).values()
        ):
            plan = mark_step_skipped(
                self._guided_plan, self._active_guided_step_id()
            )
            self._guided_plan = plan
            await SetupPlanStore(self.hass).async_save(plan)
            return await self.async_step_guided_summary()
        if provider_type == ENTRY_TYPE_MEMPOOL:
            return await self.async_step_mempool()
        if provider_type == ENTRY_TYPE_MINER:
            return await self.async_step_miner()
        if provider_type == ENTRY_TYPE_POOL_ACCOUNT:
            return await self.async_step_ocean()
        if provider_type == ENTRY_TYPE_ENERGY:
            return await self.async_step_energy()
        if provider_type == "workers":
            return await self.async_step_guided_workers()
        return self.async_abort(reason="unknown")

    @staticmethod
    def _guided_step_label(step) -> str:
        """Return a non-technical summary label for one next action."""
        if step is None:
            return "complete"
        if step.action == "review_existing":
            return f"review_{step.provider_type}"
        if step.action == "select_existing":
            return f"select_{step.provider_type}"
        return step.provider_type

    def _guided_dependency_entry_id(self, provider_type: str) -> str | None:
        """Return the explicitly completed provider used by this plan."""
        plan = getattr(self, "_guided_plan", None)
        if plan is None:
            return None
        return next(
            (
                step.completed_entry_id
                for step in plan.steps
                if step.provider_type == provider_type
                and step.status in (SetupStepStatus.COMPLETED, SetupStepStatus.REUSED)
            ),
            None,
        )

    async def async_step_miner_no_results(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Offer a repeat scan or the manual fallback after an empty result."""
        if user_input is not None:
            if user_input[CONF_MINER_METHOD] == MINER_METHOD_DISCOVERY:
                return await self.async_step_miner_discovery()
            return await self.async_step_miner_manual()
        return self.async_show_form(
            step_id="miner_no_results",
            data_schema=MINER_METHOD_SCHEMA,
            description_placeholders={"result": "no_miners_found"},
        )

    async def async_step_miner_manual(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Validate a manually entered miner and continue the selected flow."""
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                snapshot = await self._async_probe_snapshot(user_input[CONF_HOST])
            except (MinerTimeoutError, MinerConnectionError):
                errors["base"] = "cannot_connect"
            except MinerUnsupportedFirmwareError:
                errors["base"] = "unsupported_firmware"
            except MinerProtocolError:
                errors["base"] = "invalid_response"
            else:
                host = str(user_input[CONF_HOST])
                await self.async_set_unique_id(snapshot.identity.miner_id)
                await self._async_abort_if_unique_id_configured()
                return await self._async_create_provider_entry(
                    title=_entry_title(snapshot.identity),
                    data=_identity_data(host, snapshot.identity),
                )
        host = user_input.get(CONF_HOST, "") if user_input is not None else ""
        return self.async_show_form(
            step_id="miner_manual",
            data_schema=vol.Schema(
                {vol.Required(CONF_HOST, default=host): selector.TextSelector()}
            ),
            errors=errors,
        )

    async def async_step_miner_discovery(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Run a bounded private-network scan and display validated results."""
        errors: dict[str, str] = {}
        if user_input is not None:
            network = str(user_input[CONF_MINER_DISCOVERY_NETWORK])
            try:
                normalize_discovery_network(network)
                results = await async_discover_miners(
                    async_get_clientsession(self.hass), network
                )
            except ValueError:
                errors[CONF_MINER_DISCOVERY_NETWORK] = "invalid_discovery_network"
            else:
                available_results = tuple(
                    result
                    for result in results
                    if not self._miner_id_is_configured(result)
                )
                if results and not available_results:
                    return self.async_abort(reason="already_configured")
                if not available_results:
                    return await self.async_step_miner_no_results()
                self._miner_discovery_results = available_results
                return await self.async_step_miner_select()
        suggested = self._configured_discovery_network()
        if suggested is None:
            suggested = await async_suggest_local_network()
        return self.async_show_form(
            step_id="miner_discovery",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_MINER_DISCOVERY_NETWORK,
                        default=user_input[CONF_MINER_DISCOVERY_NETWORK]
                        if user_input is not None
                        else suggested,
                    ): selector.TextSelector()
                }
            ),
            errors=errors,
        )

    async def async_step_miner_select(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Show validated discovery results before they are adopted."""
        results: tuple[MinerDiscoveryResult, ...] = getattr(
            self, "_miner_discovery_results", ()
        )
        by_host = {result.host: result for result in results}
        if user_input is not None:
            result = by_host.get(str(user_input[CONF_HOST]))
            if result is None:
                return self.async_abort(reason="unknown")
            await self.async_set_unique_id(result.snapshot.identity.miner_id)
            await self._async_abort_if_unique_id_configured()
            return await self._async_create_provider_entry(
                title=_entry_title(result.snapshot.identity),
                data=_identity_data(result.host, result.snapshot.identity),
            )
        options = [
            {
                "value": result.host,
                "label": (f"{result.snapshot.identity.model} · {result.host} · new"),
            }
            for result in results
        ]
        return self.async_show_form(
            step_id="miner_select",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_HOST): selector.SelectSelector(
                        {"options": options, "mode": "dropdown"}
                    )
                }
            ),
        )

    async def async_step_miner(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Offer automatic discovery and manual entry as equivalent paths."""
        if user_input is not None and CONF_HOST in user_input:
            return await self.async_step_miner_manual(user_input)
        if user_input is not None:
            if user_input[CONF_MINER_METHOD] == MINER_METHOD_DISCOVERY:
                return await self.async_step_miner_discovery()
            return await self.async_step_miner_manual()
        return self.async_show_form(step_id="miner", data_schema=MINER_METHOD_SCHEMA)

    async def async_step_mempool(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Validate and save an independent Mempool provider entry."""
        errors: dict[str, str] = {}
        if user_input is None:
            return self.async_show_form(
                step_id="mempool", data_schema=_mempool_schema()
            )
        base_url = str(user_input[CONF_MEMPOOL_BASE_URL])
        currencies = tuple(sorted(user_input[CONF_MEMPOOL_CURRENCIES]))
        try:
            normalized = normalize_base_url(base_url)
            provider = MempoolProvider(async_get_clientsession(self.hass), normalized)
            await provider.async_get_prices(currencies)
        except ValueError:
            _LOGGER.debug("Mempool validation failed: invalid URL")
            errors[CONF_MEMPOOL_BASE_URL] = "invalid_url"
        except BitcoinProviderError as err:
            _LOGGER.debug("Mempool validation failed: %s", type(err).__name__)
            errors["base"] = "cannot_connect"
        else:
            _LOGGER.debug("Mempool provider validation succeeded")
            if self._mempool_url_is_configured(normalized):
                _LOGGER.debug(
                    "Mempool config entry creation aborted: URL already configured"
                )
                return self.async_abort(reason="already_configured")
            await self.async_set_unique_id(provider.provider_instance_id)
            await self._async_abort_if_unique_id_configured()
            _LOGGER.debug("Creating %s config entry", ENTRY_TYPE_MEMPOOL)
            return await self._async_create_provider_entry(
                title=f"Mempool ({urlsplit(normalized).netloc})",
                data={
                    CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
                    CONF_MEMPOOL_BASE_URL: normalized,
                    CONF_PROVIDER_INSTANCE_ID: provider.provider_instance_id,
                },
                options={CONF_MEMPOOL_CURRENCIES: list(currencies)},
            )
        return self.async_show_form(
            step_id="mempool",
            data_schema=_mempool_schema(user_input),
            errors=errors,
        )

    async def async_step_energy(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Start an independent read-only energy tariff profile."""
        profile = getattr(self, "_energy_profile", {})
        errors: dict[str, str] = {}
        if user_input is not None:
            name = str(user_input[CONF_TARIFF_NAME]).strip()
            if not name:
                errors[CONF_TARIFF_NAME] = "invalid_tariff_name"
            currency = str(user_input[CONF_TARIFF_CURRENCY]).strip().upper()
            if len(currency) != 3 or not currency.isalpha():
                errors[CONF_TARIFF_CURRENCY] = "invalid_currency"
            if not errors:
                self._energy_profile = {
                    **profile,
                    **user_input,
                    CONF_TARIFF_NAME: name,
                    CONF_TARIFF_CURRENCY: currency,
                }
                return await self.async_step_energy_source()
        return self.async_show_form(
            step_id="energy",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_TARIFF_NAME,
                        default=profile.get(CONF_TARIFF_NAME, ""),
                    ): selector.TextSelector(),
                    vol.Required(
                        CONF_TARIFF_TYPE,
                        default=profile.get(CONF_TARIFF_TYPE, TARIFF_TYPE_FIXED),
                    ): selector.SelectSelector(
                        {
                            "options": list(ENERGY_TARIFF_TYPES),
                            "mode": "dropdown",
                            "translation_key": "tariff_type",
                        }
                    ),
                    vol.Required(
                        CONF_TARIFF_CURRENCY,
                        default=profile.get(CONF_TARIFF_CURRENCY, "EUR"),
                    ): selector.TextSelector(),
                    vol.Required(
                        CONF_TARIFF_ENABLED,
                        default=profile.get(CONF_TARIFF_ENABLED, True),
                    ): selector.BooleanSelector(),
                }
            ),
            errors=errors,
        )

    async def async_step_energy_source(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Configure and validate a tariff's explicit price source."""
        errors: dict[str, str] = {}
        tariff_type = self._energy_profile[CONF_TARIFF_TYPE]
        fixed = tariff_type in (TARIFF_TYPE_FIXED, TARIFF_TYPE_ISLAND_FIXED)
        if user_input is not None:
            validated, errors = _validate_energy_source(
                self.hass, user_input, tariff_type
            )
            if not errors:
                self._energy_profile.update(validated)
                return await self.async_step_energy_assignment()
        schema: dict[Any, Any] = {}
        if fixed:
            schema[
                vol.Required(
                    CONF_TARIFF_FIXED_PRICE,
                    default=user_input.get(CONF_TARIFF_FIXED_PRICE)
                    if user_input is not None
                    else self._energy_profile.get(CONF_TARIFF_FIXED_PRICE, 0.28),
                )
            ] = vol.Coerce(float)
        else:
            price_value = (
                user_input.get(CONF_TARIFF_PRICE_ENTITY)
                if user_input is not None
                else self._energy_profile.get(CONF_TARIFF_PRICE_ENTITY)
            )
            price_marker = (
                vol.Required(CONF_TARIFF_PRICE_ENTITY)
                if price_value in (None, "")
                else vol.Required(CONF_TARIFF_PRICE_ENTITY, default=price_value)
            )
            schema[price_marker] = selector.EntitySelector()
            forecast_value = (
                user_input.get(CONF_TARIFF_FORECAST_ENTITY)
                if user_input is not None
                else self._energy_profile.get(CONF_TARIFF_FORECAST_ENTITY)
            )
            forecast_marker = (
                vol.Optional(CONF_TARIFF_FORECAST_ENTITY)
                if forecast_value in (None, "")
                else vol.Optional(CONF_TARIFF_FORECAST_ENTITY, default=forecast_value)
            )
            schema[forecast_marker] = selector.EntitySelector()
        schema[
            vol.Required(
                CONF_TARIFF_FALLBACK_ENABLED,
                default=user_input.get(CONF_TARIFF_FALLBACK_ENABLED)
                if user_input is not None
                else self._energy_profile.get(CONF_TARIFF_FALLBACK_ENABLED, False),
            )
        ] = selector.BooleanSelector()
        schema[
            vol.Optional(
                CONF_TARIFF_FALLBACK_PRICE,
                default=user_input.get(CONF_TARIFF_FALLBACK_PRICE)
                if user_input is not None
                else self._energy_profile.get(CONF_TARIFF_FALLBACK_PRICE),
            )
        ] = vol.Any(None, vol.Coerce(float))
        schema[
            vol.Required(
                CONF_ENERGY_MAX_DATA_AGE,
                default=user_input.get(CONF_ENERGY_MAX_DATA_AGE)
                if user_input is not None
                else self._energy_profile.get(CONF_ENERGY_MAX_DATA_AGE, 900),
            )
        ] = vol.Coerce(int)
        return self.async_show_form(
            step_id="energy_source", data_schema=vol.Schema(schema), errors=errors
        )

    async def async_step_energy_assignment(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Select one deterministic assignment scope for the tariff."""
        errors: dict[str, str] = {}
        if user_input is not None:
            validated, errors = _validate_energy_assignment(
                self.hass, user_input, self._pending_miner_ids()
            )
            if not errors:
                self._energy_profile.update(validated)
                return await self.async_step_energy_review()
        miner_options = [
            {"value": entry.data[CONF_MINER_ID], "label": entry.title}
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if _provider_type(entry.data) == ENTRY_TYPE_MINER
            and entry.data.get(CONF_MINER_ID)
        ]
        configured_ids = {
            option["value"] for option in miner_options if "value" in option
        }
        miner_options.extend(
            {"value": miner_id, "label": miner_id}
            for miner_id in self._pending_miner_ids() - configured_ids
        )
        values = self._energy_profile
        if user_input is not None:
            values = {**values, **user_input}
        fields: dict[Any, Any] = {
            vol.Required(
                CONF_ASSIGNMENT_SCOPE,
                default=values.get(CONF_ASSIGNMENT_SCOPE, "global"),
            ): selector.SelectSelector(
                {
                    "options": ["global", "site", "group", "miner"],
                    "mode": "dropdown",
                    "translation_key": "assignment_scope",
                }
            ),
            vol.Optional(
                CONF_ENERGY_MINER_IDS,
                default=values.get(CONF_ENERGY_MINER_IDS, []),
            ): selector.SelectSelector(
                {
                    "options": miner_options,
                    "multiple": True,
                    "custom_value": True,
                    "mode": "dropdown",
                }
            ),
            vol.Required(
                CONF_ASSIGNMENT_PRIORITY,
                default=values.get(CONF_ASSIGNMENT_PRIORITY, 0),
            ): vol.Coerce(int),
        }
        target = values.get(CONF_ASSIGNMENT_TARGET_ID)
        target_marker = (
            vol.Optional(CONF_ASSIGNMENT_TARGET_ID)
            if target is None
            else vol.Optional(CONF_ASSIGNMENT_TARGET_ID, default=target)
        )
        fields[target_marker] = selector.TextSelector()
        site_id = values.get(CONF_ENERGY_SITE_ID)
        site_marker = (
            vol.Optional(CONF_ENERGY_SITE_ID)
            if site_id is None
            else vol.Optional(CONF_ENERGY_SITE_ID, default=site_id)
        )
        fields[site_marker] = selector.TextSelector()
        return self.async_show_form(
            step_id="energy_assignment",
            data_schema=vol.Schema(fields),
            errors=errors,
        )

    def _pending_miner_ids(self) -> set[str]:
        """Return validated miners collected for deferred setup."""
        return {
            str(item["data"][CONF_MINER_ID])
            for item in getattr(self, "_guided_pending_entries", {}).values()
            if item["data"].get(CONF_PROVIDER_TYPE) == ENTRY_TYPE_MINER
            and item["data"].get(CONF_MINER_ID)
        }

    async def async_step_energy_review(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Create only a fully validated energy tariff entry."""
        if user_input is not None:
            if not user_input.get(CONF_COMPLETE_CONFIRM):
                return await self.async_step_energy_review()
            profile = self._energy_profile
            reconfigure_entry = getattr(self, "_energy_reconfigure_entry", None)
            if reconfigure_entry is not None:
                self.hass.config_entries.async_update_entry(
                    reconfigure_entry,
                    title=str(profile[CONF_TARIFF_NAME]),
                    data={
                        **reconfigure_entry.data,
                        **profile,
                        CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY,
                        CONF_PROVIDER_INSTANCE_ID: reconfigure_entry.data[
                            CONF_PROVIDER_INSTANCE_ID
                        ],
                        CONF_TARIFF_ID: reconfigure_entry.data[CONF_TARIFF_ID],
                    },
                    options={},
                )
                await self.hass.config_entries.async_reload(reconfigure_entry.entry_id)
                return self.async_abort(reason="reconfigure_successful")
            tariff_id = sha256(
                (
                    f"{profile[CONF_TARIFF_NAME]}:{profile[CONF_TARIFF_TYPE]}:"
                    f"{profile[CONF_ASSIGNMENT_SCOPE]}:"
                    f"{profile[CONF_ASSIGNMENT_TARGET_ID]}"
                ).encode()
            ).hexdigest()[:16]
            for entry in self.hass.config_entries.async_entries(DOMAIN):
                if (
                    _provider_type(entry.data) == ENTRY_TYPE_ENERGY
                    and entry.unique_id == tariff_id
                ):
                    return self.async_abort(reason="already_configured")
            await self.async_set_unique_id(tariff_id)
            await self._async_abort_if_unique_id_configured()
            data = {
                **profile,
                CONF_PROVIDER_TYPE: ENTRY_TYPE_ENERGY,
                CONF_PROVIDER_INSTANCE_ID: tariff_id,
                CONF_TARIFF_ID: tariff_id,
                CONF_TARIFF_ENABLED: bool(profile.get(CONF_TARIFF_ENABLED, True)),
            }
            return await self._async_create_provider_entry(
                title=str(profile[CONF_TARIFF_NAME]),
                data=data,
                options={},
            )
        profile = self._energy_profile
        return self.async_show_form(
            step_id="energy_review",
            data_schema=vol.Schema(
                {vol.Required(CONF_COMPLETE_CONFIRM, default=True): bool}
            ),
            description_placeholders={
                "tariff": str(profile[CONF_TARIFF_NAME]),
                "tariff_type": str(profile[CONF_TARIFF_TYPE]),
                "currency": str(profile[CONF_TARIFF_CURRENCY]),
                "scope": str(profile[CONF_ASSIGNMENT_SCOPE]),
                "target": str(profile[CONF_ASSIGNMENT_TARGET_ID]),
            },
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Change a configured miner's host while preserving its identity."""
        errors: dict[str, str] = {}
        entry = self.hass.config_entries.async_get_entry(self.context["entry_id"])
        if entry is None:
            _LOGGER.debug("Reconfiguration aborted: config entry is unknown")
            return self.async_abort(reason="unknown")
        if _provider_type(entry.data) == ENTRY_TYPE_MEMPOOL:
            return await self._async_reconfigure_mempool(entry, user_input)
        if _is_pool_account_type(_provider_type(entry.data)):
            return await self._async_reconfigure_ocean(entry, user_input)
        if _provider_type(entry.data) == ENTRY_TYPE_ENERGY:
            self._energy_reconfigure_entry = entry
            self._energy_profile = {**entry.data, **entry.options}
            return await self.async_step_energy(user_input)
        if user_input is not None:
            try:
                identity = await self._async_probe(user_input[CONF_HOST])
                if identity.miner_id != entry.data[CONF_MINER_ID]:
                    raise MinerIdentityConflictError
            except MinerTimeoutError:
                errors["base"] = "cannot_connect"
            except MinerConnectionError:
                errors["base"] = "cannot_connect"
            except MinerUnsupportedFirmwareError:
                errors["base"] = "unsupported_firmware"
            except MinerProtocolError:
                errors["base"] = "invalid_response"
            except MinerIdentityConflictError:
                errors["base"] = "identity_conflict"
            except Exception:
                errors["base"] = "unknown"
            else:
                self.hass.config_entries.async_update_entry(
                    entry,
                    data=_identity_data(user_input[CONF_HOST], identity),
                    title=_entry_title(identity),
                )
                await self.hass.config_entries.async_reload(entry.entry_id)
                return self.async_abort(reason="reconfigure_successful")
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=vol.Schema(
                {vol.Required(CONF_HOST, default=entry.data.get(CONF_HOST, "")): str}
            ),
            errors=errors,
        )

    async def _async_reconfigure_mempool(
        self,
        entry: config_entries.ConfigEntry,
        user_input: dict[str, Any] | None,
    ) -> FlowResult:
        """Update a Mempool URL while rejecting another configured instance."""
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                normalized = normalize_base_url(user_input[CONF_MEMPOOL_BASE_URL])
                provider = MempoolProvider(
                    async_get_clientsession(self.hass), normalized
                )
                await provider.async_get_prices(
                    tuple(
                        entry.options.get(CONF_MEMPOOL_CURRENCIES, MEMPOOL_CURRENCIES)
                    )
                )
            except ValueError:
                _LOGGER.debug("Mempool reconfiguration failed: invalid URL")
                errors[CONF_MEMPOOL_BASE_URL] = "invalid_url"
            except BitcoinProviderError as err:
                _LOGGER.debug("Mempool reconfiguration failed: %s", type(err).__name__)
                errors["base"] = "cannot_connect"
            else:
                if self._mempool_url_is_configured(
                    normalized, exclude_entry_id=entry.entry_id
                ):
                    _LOGGER.debug("Mempool reconfiguration aborted: already configured")
                    return self.async_abort(reason="already_configured")
                self.hass.config_entries.async_update_entry(
                    entry,
                    title=f"Mempool ({urlsplit(normalized).netloc})",
                    data={
                        **entry.data,
                        CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
                        CONF_MEMPOOL_BASE_URL: normalized,
                        CONF_PROVIDER_INSTANCE_ID: entry.data[
                            CONF_PROVIDER_INSTANCE_ID
                        ],
                    },
                )
                await self.hass.config_entries.async_reload(entry.entry_id)
                return self.async_abort(reason="reconfigure_successful")
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_MEMPOOL_BASE_URL,
                        default=entry.data[CONF_MEMPOOL_BASE_URL],
                    ): str
                }
            ),
            errors=errors,
        )

    async def async_step_ocean(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Select an existing Mempool entry as OCEAN's shared data source."""
        sources = self._mempool_sources()
        if not sources:
            return self.async_abort(reason="mempool_required")
        source_by_id = {source.entry_id: source for source in sources}
        selected_id = (
            str(user_input[CONF_OCEAN_MEMPOOL_ENTRY_ID])
            if user_input is not None
            else None
        )
        if selected_id is not None:
            source = source_by_id.get(selected_id)
            if source is None:
                return self.async_show_form(
                    step_id="ocean",
                    data_schema=self._ocean_source_schema(
                        sources,
                        default_source_id=selected_id,
                        default_account_id=str(
                            user_input.get(CONF_OCEAN_ACCOUNT_ID) or ""
                        ),
                    ),
                    errors={CONF_OCEAN_MEMPOOL_ENTRY_ID: "unknown_source"},
                )
            raw_account_id = user_input[CONF_OCEAN_ACCOUNT_ID]
            account_id = str(raw_account_id).strip()
            if not account_id or account_id != raw_account_id:
                return self.async_show_form(
                    step_id="ocean",
                    data_schema=self._ocean_source_schema(
                        sources,
                        default_source_id=selected_id,
                        default_account_id=str(raw_account_id),
                    ),
                    errors={CONF_OCEAN_ACCOUNT_ID: "invalid_account_id"},
                )
            try:
                await self._async_validate_ocean_account(account_id)
            except MiningPoolProviderError:
                return self.async_show_form(
                    step_id="ocean",
                    data_schema=self._ocean_source_schema(
                        sources,
                        default_source_id=selected_id,
                        default_account_id=account_id,
                    ),
                    errors={"base": "cannot_connect"},
                )
            return await self._async_create_ocean_entry(source, account_id)
        detected = self._detected_ocean_identities()
        detected_account = (
            next(iter({account for account, _worker, _miner in detected}))
            if len({account for account, _worker, _miner in detected}) == 1
            else None
        )
        return self.async_show_form(
            step_id="ocean",
            data_schema=self._ocean_source_schema(
                sources, default_account_id=detected_account
            ),
        )

    async def _async_create_ocean_entry(
        self, source: config_entries.ConfigEntry, account_id: str
    ) -> FlowResult:
        """Create one deduplicated OCEAN account entry."""
        if any(
            _is_pool_account_type(_provider_type(entry.data))
            and (
                entry.data.get(CONF_OCEAN_ACCOUNT_ID) == account_id
                or (
                    CONF_OCEAN_ACCOUNT_ID not in entry.data
                    and entry.data.get(CONF_OCEAN_MEMPOOL_ENTRY_ID) == source.entry_id
                )
            )
            for entry in self.hass.config_entries.async_entries(DOMAIN)
        ):
            return self.async_abort(reason="already_configured")
        ocean_id = _ocean_account_provider_id(account_id)
        await self.async_set_unique_id(ocean_id)
        await self._async_abort_if_unique_id_configured()
        return await self._async_create_provider_entry(
            title=f"OCEAN account ({ocean_id[-8:]})",
            data={
                CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
                CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
                CONF_OCEAN_ACCOUNT_ID: account_id,
                CONF_PROVIDER_INSTANCE_ID: ocean_id,
            },
        )

    async def _async_reconfigure_ocean(
        self,
        entry: config_entries.ConfigEntry,
        user_input: dict[str, Any] | None,
    ) -> FlowResult:
        """Change the shared Mempool source while preserving OCEAN identity."""
        sources = self._mempool_sources()
        if not sources:
            return self.async_abort(reason="mempool_required")
        if user_input is not None:
            raw_account_id = user_input.get(
                CONF_OCEAN_ACCOUNT_ID, entry.data.get(CONF_OCEAN_ACCOUNT_ID, "")
            )
            account_id = str(raw_account_id).strip()
            if not account_id or account_id != raw_account_id:
                return self.async_show_form(
                    step_id="reconfigure",
                    data_schema=self._ocean_source_schema(
                        sources,
                        default_source_id=str(
                            user_input.get(
                                CONF_OCEAN_MEMPOOL_ENTRY_ID,
                                entry.data[CONF_OCEAN_MEMPOOL_ENTRY_ID],
                            )
                        ),
                        default_account_id=account_id,
                    ),
                    errors={CONF_OCEAN_ACCOUNT_ID: "invalid_account_id"},
                )
            source = next(
                (
                    candidate
                    for candidate in sources
                    if candidate.entry_id == user_input.get(CONF_OCEAN_MEMPOOL_ENTRY_ID)
                ),
                None,
            )
            if source is None:
                return self.async_show_form(
                    step_id="reconfigure",
                    data_schema=self._ocean_source_schema(
                        sources,
                        default_source_id=entry.data[CONF_OCEAN_MEMPOOL_ENTRY_ID],
                        default_account_id=account_id,
                    ),
                    errors={CONF_OCEAN_MEMPOOL_ENTRY_ID: "unknown_source"},
                )
            if account_id is not None and any(
                candidate.entry_id != entry.entry_id
                and _is_pool_account_type(_provider_type(candidate.data))
                and candidate.data.get(CONF_OCEAN_ACCOUNT_ID) == account_id
                for candidate in self.hass.config_entries.async_entries(DOMAIN)
            ):
                return self.async_abort(reason="already_configured")
            configured_account = entry.data.get(CONF_OCEAN_ACCOUNT_ID)
            if configured_account is not None and account_id != configured_account:
                return self.async_show_form(
                    step_id="reconfigure",
                    data_schema=self._ocean_source_schema(
                        sources,
                        default_source_id=source.entry_id,
                        default_account_id=str(configured_account),
                    ),
                    errors={CONF_OCEAN_ACCOUNT_ID: "account_identity_conflict"},
                )
            try:
                await self._async_validate_ocean_account(account_id)
            except MiningPoolProviderError:
                return self.async_show_form(
                    step_id="reconfigure",
                    data_schema=self._ocean_source_schema(
                        sources,
                        default_source_id=source.entry_id,
                        default_account_id=account_id,
                    ),
                    errors={"base": "cannot_connect"},
                )
            title = (
                f"OCEAN account ({_ocean_account_provider_id(account_id)[-8:]})"
                if isinstance(account_id, str)
                else f"OCEAN pool ({source.title or 'Mempool'})"
            )
            self.hass.config_entries.async_update_entry(
                entry,
                title=title,
                data={
                    **entry.data,
                    CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id,
                    CONF_OCEAN_ACCOUNT_ID: account_id,
                },
            )
            await self.hass.config_entries.async_reload(entry.entry_id)
            return self.async_abort(reason="reconfigure_successful")
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=self._ocean_source_schema(
                sources,
                default_source_id=entry.data[CONF_OCEAN_MEMPOOL_ENTRY_ID],
                default_account_id=entry.data.get(CONF_OCEAN_ACCOUNT_ID),
            ),
        )

    def _mempool_sources(self) -> list[config_entries.ConfigEntry]:
        """Return configured Mempool entries in deterministic order."""
        entries = (
            entry
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if _provider_type(entry.data) == ENTRY_TYPE_MEMPOOL
        )
        plan = getattr(self, "_guided_plan", None)
        current_step = (
            next(
                (step for step in plan.steps if step.step_id == plan.current_step_id),
                None,
            )
            if plan is not None
            else None
        )
        if (
            current_step is not None
            and current_step.provider_type == ENTRY_TYPE_POOL_ACCOUNT
        ):
            selected_id = self._guided_dependency_entry_id(ENTRY_TYPE_MEMPOOL)
            entries = (entry for entry in entries if entry.entry_id == selected_id)
        sources = list(
            sorted(
                entries,
                key=lambda entry: (entry.title, entry.entry_id),
            )
        )
        if any(
            item["data"].get(CONF_PROVIDER_TYPE) == ENTRY_TYPE_MEMPOOL
            for item in getattr(self, "_guided_pending_entries", {}).values()
        ):
            sources.append(
                SimpleNamespace(
                    entry_id="__guided_pending_mempool__",
                    title="New Mempool source",
                    data={CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL},
                )
            )
        return sources

    @staticmethod
    def _ocean_source_schema(
        sources: list[config_entries.ConfigEntry],
        *,
        include_account: bool = True,
        default_source_id: str | None = None,
        default_account_id: str | None = None,
    ) -> vol.Schema:
        """Build a non-credential Mempool source selector."""
        source_marker = (
            vol.Required(CONF_OCEAN_MEMPOOL_ENTRY_ID)
            if default_source_id is None
            else vol.Required(CONF_OCEAN_MEMPOOL_ENTRY_ID, default=default_source_id)
        )
        fields: dict[vol.Marker, Any] = {
            source_marker: selector.SelectSelector(
                {
                    "options": [
                        {
                            "value": source.entry_id,
                            "label": source.title or "Mempool",
                        }
                        for source in sources
                    ],
                    "mode": "dropdown",
                }
            )
        }
        if include_account:
            account_marker = (
                vol.Required(CONF_OCEAN_ACCOUNT_ID)
                if default_account_id is None
                else vol.Required(CONF_OCEAN_ACCOUNT_ID, default=default_account_id)
            )
            fields[account_marker] = selector.TextSelector()
        return vol.Schema(fields)

    async def _async_probe(self, host: str) -> MinerIdentity:
        """Probe the only implemented firmware family."""
        return (await self._async_probe_snapshot(host)).identity

    async def _async_validate_ocean_account(self, account_id: str) -> tuple[Any, ...]:
        """Verify an account and return the current provider worker identities."""
        provider = OceanWorkerProvider(async_get_clientsession(self.hass))
        try:
            await provider.async_get_account(account_id)
            return await provider.async_get_workers(account_id)
        finally:
            await provider.async_close()

    async def _async_probe_snapshot(self, host: str):
        """Probe telemetry and identity in one real API connection."""
        return await AxeOSAdapter(
            async_get_clientsession(self.hass), host
        ).async_get_snapshot()

    def _miner_id_is_configured(self, result: MinerDiscoveryResult) -> bool:
        """Return whether a discovered stable miner identity already exists."""
        return any(
            entry.unique_id == result.snapshot.identity.miner_id
            for entry in self.hass.config_entries.async_entries(DOMAIN)
        )

    def _configured_discovery_network(self) -> str | None:
        """Reuse an explicitly saved private network preference."""
        return next(
            (
                str(entry.options[CONF_MINER_DISCOVERY_NETWORK])
                for entry in self.hass.config_entries.async_entries(DOMAIN)
                if _provider_type(entry.data) == ENTRY_TYPE_MINER
                and isinstance(entry.options.get(CONF_MINER_DISCOVERY_NETWORK), str)
            ),
            None,
        )

    def _detected_ocean_identities(self) -> tuple[tuple[str, str, str], ...]:
        """Return unambiguous OCEAN observations from configured miner firmware."""
        identities: set[tuple[str, str, str]] = set()
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            if _provider_type(entry.data) != ENTRY_TYPE_MINER:
                continue
            runtime = getattr(entry, "runtime_data", None)
            snapshot = getattr(getattr(runtime, "coordinator", None), "data", None)
            if snapshot is None:
                continue
            for configuration in snapshot.pool_configurations:
                parsed = parse_ocean_pool_username(
                    configuration.host, configuration.username
                )
                if parsed is not None:
                    identities.add((*parsed, snapshot.identity.miner_id))
        return tuple(sorted(identities))

    async def _async_abort_if_unique_id_configured(self) -> None:
        """Abort duplicate flows across supported Home Assistant versions."""
        abort = getattr(self, "async_abort_if_unique_id_configured", None)
        if abort is not None:
            await abort()
            return
        self._abort_if_unique_id_configured()

    def _mempool_url_is_configured(
        self, base_url: str, *, exclude_entry_id: str | None = None
    ) -> bool:
        """Return whether a normalized Mempool endpoint is already configured."""
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            if (
                entry.entry_id == exclude_entry_id
                or _provider_type(entry.data) != ENTRY_TYPE_MEMPOOL
            ):
                continue
            try:
                configured_url = normalize_base_url(entry.data[CONF_MEMPOOL_BASE_URL])
            except (KeyError, ValueError):
                continue
            if configured_url == base_url:
                return True
        return False

    @staticmethod
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> BitcoinMiningOptionsFlow:
        """Return the options flow."""
        return BitcoinMiningOptionsFlow()


class BitcoinMiningOptionsFlow(config_entries.OptionsFlow):
    """Configure polling without changing the device identity."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Validate and save the polling interval."""
        errors: dict[str, str] = {}
        if _provider_type(self.config_entry.data) == ENTRY_TYPE_ENERGY:
            values = {**self.config_entry.data, **self.config_entry.options}
            if user_input is not None:
                values.update(user_input)
            selected_type = str(values[CONF_TARIFF_TYPE])
            if user_input is not None:
                validated, errors = _validate_energy_source(
                    self.hass, user_input, selected_type
                )
                name = str(user_input.get(CONF_TARIFF_NAME) or "").strip()
                if not name:
                    errors[CONF_TARIFF_NAME] = "invalid_tariff_name"
                currency = str(user_input.get(CONF_TARIFF_CURRENCY) or "").upper()
                if len(currency) != 3 or not currency.isalpha():
                    errors[CONF_TARIFF_CURRENCY] = "invalid_currency"
                validated[CONF_TARIFF_NAME] = name
                validated[CONF_TARIFF_CURRENCY] = currency
                validated, assignment_errors = _validate_energy_assignment(
                    self.hass, validated
                )
                errors.update(assignment_errors)
                if not errors:
                    return self.async_create_entry(title="", data=validated)
            price_entity = values.get(CONF_TARIFF_PRICE_ENTITY)
            price_entity_marker = (
                vol.Optional(CONF_TARIFF_PRICE_ENTITY)
                if price_entity in (None, "")
                else vol.Optional(CONF_TARIFF_PRICE_ENTITY, default=price_entity)
            )
            forecast_entity = values.get(CONF_TARIFF_FORECAST_ENTITY)
            forecast_entity_marker = (
                vol.Optional(CONF_TARIFF_FORECAST_ENTITY)
                if forecast_entity in (None, "")
                else vol.Optional(CONF_TARIFF_FORECAST_ENTITY, default=forecast_entity)
            )
            fields: dict[Any, Any] = {
                vol.Required(
                    CONF_TARIFF_TYPE, default=selected_type
                ): selector.SelectSelector(
                    {
                        "options": list(ENERGY_TARIFF_TYPES),
                        "mode": "dropdown",
                        "translation_key": "tariff_type",
                    }
                ),
                vol.Required(
                    CONF_TARIFF_NAME,
                    default=values[CONF_TARIFF_NAME],
                ): selector.TextSelector(),
                vol.Required(
                    CONF_TARIFF_CURRENCY,
                    default=values[CONF_TARIFF_CURRENCY],
                ): selector.TextSelector(),
                vol.Required(
                    CONF_TARIFF_ENABLED,
                    default=values.get(CONF_TARIFF_ENABLED, True),
                ): selector.BooleanSelector(),
                vol.Required(
                    CONF_TARIFF_FALLBACK_ENABLED,
                    default=values.get(CONF_TARIFF_FALLBACK_ENABLED, False),
                ): selector.BooleanSelector(),
                vol.Optional(
                    CONF_TARIFF_FIXED_PRICE,
                    default=values.get(CONF_TARIFF_FIXED_PRICE),
                ): vol.Any(None, vol.Coerce(float)),
                price_entity_marker: selector.EntitySelector(),
                forecast_entity_marker: selector.EntitySelector(),
                vol.Optional(
                    CONF_TARIFF_FALLBACK_PRICE,
                    default=values.get(CONF_TARIFF_FALLBACK_PRICE),
                ): vol.Any(None, vol.Coerce(float)),
                vol.Required(
                    CONF_ENERGY_MAX_DATA_AGE,
                    default=values.get(CONF_ENERGY_MAX_DATA_AGE, 900),
                ): vol.Coerce(int),
                vol.Required(
                    CONF_ASSIGNMENT_SCOPE,
                    default=values[CONF_ASSIGNMENT_SCOPE],
                ): selector.SelectSelector(
                    {
                        "options": ["global", "site", "group", "miner"],
                        "mode": "dropdown",
                        "translation_key": "assignment_scope",
                    }
                ),
                vol.Optional(
                    CONF_ASSIGNMENT_TARGET_ID,
                    default=values[CONF_ASSIGNMENT_TARGET_ID],
                ): selector.TextSelector(),
                vol.Optional(
                    CONF_ENERGY_MINER_IDS,
                    default=values.get(CONF_ENERGY_MINER_IDS, []),
                ): selector.SelectSelector(
                    {
                        "options": self._miner_options(),
                        "multiple": True,
                        "custom_value": True,
                        "mode": "dropdown",
                    }
                ),
            }
            return self.async_show_form(
                step_id="init", data_schema=vol.Schema(fields), errors=errors
            )
        if _is_pool_account_type(_provider_type(self.config_entry.data)):
            fields = (
                (
                    CONF_OCEAN_INFO_INTERVAL,
                    DEFAULT_OCEAN_POOL_INFO_INTERVAL,
                ),
                (
                    CONF_OCEAN_BLOCKS_INTERVAL,
                    DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL,
                ),
                (
                    CONF_OCEAN_HISTORY_INTERVAL,
                    DEFAULT_OCEAN_POOL_HISTORY_INTERVAL,
                ),
                (
                    CONF_OCEAN_ACCOUNT_INTERVAL,
                    DEFAULT_OCEAN_ACCOUNT_INTERVAL,
                ),
            )
            values = dict(self.config_entry.options)
            if user_input is not None:
                values.update(user_input)
            if user_input is not None:
                option_values = dict(user_input)
                miner_id = option_values.pop(CONF_WORKER_MINER_ID, None)
                worker_id = option_values.pop(CONF_WORKER_ID, None)
                if bool(miner_id) != bool(worker_id):
                    error_field = (
                        CONF_WORKER_MINER_ID if not miner_id else CONF_WORKER_ID
                    )
                    errors[error_field] = "incomplete_worker_mapping"
                for field, _default in fields:
                    interval = option_values[field]
                    maximum = (
                        MAX_OCEAN_ACCOUNT_INTERVAL
                        if field == CONF_OCEAN_ACCOUNT_INTERVAL
                        else MAX_OCEAN_POOL_INTERVAL
                    )
                    if not MIN_OCEAN_POOL_INTERVAL <= interval <= maximum:
                        errors[field] = "invalid_ocean_scan_interval"
                if not errors and miner_id and worker_id:
                    mapping_error = await self._async_save_worker_mapping(
                        str(miner_id), str(worker_id)
                    )
                    if mapping_error is not None:
                        errors[mapping_error[0]] = mapping_error[1]
                if not errors:
                    return self.async_create_entry(title="", data=option_values)
            miner_marker = (
                vol.Optional(CONF_WORKER_MINER_ID)
                if values.get(CONF_WORKER_MINER_ID) is None
                else vol.Optional(
                    CONF_WORKER_MINER_ID,
                    default=values[CONF_WORKER_MINER_ID],
                )
            )
            worker_marker = (
                vol.Optional(CONF_WORKER_ID)
                if values.get(CONF_WORKER_ID) is None
                else vol.Optional(CONF_WORKER_ID, default=values[CONF_WORKER_ID])
            )
            return self.async_show_form(
                step_id="init",
                data_schema=vol.Schema(
                    {
                        vol.Required(
                            field,
                            default=values.get(field, default),
                        ): vol.Coerce(int)
                        for field, default in fields
                    }
                    | {
                        miner_marker: selector.SelectSelector(
                            {
                                "options": self._miner_options(),
                                "mode": "dropdown",
                            }
                        ),
                        worker_marker: selector.SelectSelector(
                            {
                                "options": self._worker_options(),
                                "mode": "dropdown",
                                "custom_value": True,
                            }
                        ),
                    }
                ),
                errors=errors,
            )
        if _provider_type(self.config_entry.data) == ENTRY_TYPE_MEMPOOL:
            values = dict(self.config_entry.options)
            if user_input is not None:
                values.update(user_input)
            if user_input is not None:
                currencies = tuple(user_input.get(CONF_MEMPOOL_CURRENCIES, ()))
                if not currencies:
                    errors[CONF_MEMPOOL_CURRENCIES] = "invalid_currency"
                for field in (
                    CONF_MEMPOOL_PRICE_INTERVAL,
                    CONF_MEMPOOL_NETWORK_INTERVAL,
                    CONF_MEMPOOL_DIFFICULTY_INTERVAL,
                ):
                    interval = user_input[field]
                    if not MIN_SCAN_INTERVAL <= interval <= MAX_SCAN_INTERVAL:
                        errors[field] = "invalid_scan_interval"
                if not errors:
                    return self.async_create_entry(
                        title="",
                        data={
                            **user_input,
                            CONF_MEMPOOL_CURRENCIES: list(currencies),
                        },
                    )
            return self.async_show_form(
                step_id="init",
                data_schema=vol.Schema(
                    {
                        vol.Required(
                            CONF_MEMPOOL_CURRENCIES,
                            default=values.get(
                                CONF_MEMPOOL_CURRENCIES, list(MEMPOOL_CURRENCIES)
                            ),
                        ): vol.All(
                            cv.multi_select(MEMPOOL_CURRENCIES),
                            vol.Length(min=1),
                        ),
                        vol.Required(
                            CONF_MEMPOOL_PRICE_INTERVAL,
                            default=values.get(
                                CONF_MEMPOOL_PRICE_INTERVAL,
                                DEFAULT_MEMPOOL_PRICE_INTERVAL,
                            ),
                        ): vol.Coerce(int),
                        vol.Required(
                            CONF_MEMPOOL_NETWORK_INTERVAL,
                            default=values.get(
                                CONF_MEMPOOL_NETWORK_INTERVAL,
                                DEFAULT_MEMPOOL_NETWORK_INTERVAL,
                            ),
                        ): vol.Coerce(int),
                        vol.Required(
                            CONF_MEMPOOL_DIFFICULTY_INTERVAL,
                            default=values.get(
                                CONF_MEMPOOL_DIFFICULTY_INTERVAL,
                                DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL,
                            ),
                        ): vol.Coerce(int),
                        vol.Required(
                            CONF_MEMPOOL_ENABLE_NETWORK,
                            default=values.get(CONF_MEMPOOL_ENABLE_NETWORK, True),
                        ): selector.BooleanSelector(),
                    }
                ),
                errors=errors,
            )

        values = dict(self.config_entry.options)
        if user_input is not None:
            values.update(user_input)
            interval = user_input[CONF_SCAN_INTERVAL]
            network = user_input[CONF_MINER_DISCOVERY_NETWORK]
            try:
                normalize_discovery_network(network)
            except ValueError:
                errors[CONF_MINER_DISCOVERY_NETWORK] = "invalid_discovery_network"
            if MIN_SCAN_INTERVAL <= interval <= MAX_SCAN_INTERVAL and not errors:
                return self.async_create_entry(title="", data=user_input)
            if not MIN_SCAN_INTERVAL <= interval <= MAX_SCAN_INTERVAL:
                errors[CONF_SCAN_INTERVAL] = "invalid_scan_interval"
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_SCAN_INTERVAL,
                        default=values.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL),
                    ): vol.Coerce(int),
                    vol.Required(
                        CONF_MINER_DISCOVERY_NETWORK,
                        default=values.get(
                            CONF_MINER_DISCOVERY_NETWORK, "192.168.1.0/24"
                        ),
                    ): selector.TextSelector(),
                }
            ),
            errors=errors,
        )

    def _miner_options(self) -> list[dict[str, str]]:
        """List stable miner identities without exposing endpoints."""
        return sorted(
            (
                {
                    "value": entry.data[CONF_MINER_ID],
                    "label": entry.title or entry.data[CONF_MINER_ID],
                }
                for entry in self.hass.config_entries.async_entries(DOMAIN)
                if _provider_type(entry.data) == ENTRY_TYPE_MINER
                and isinstance(entry.data.get(CONF_MINER_ID), str)
            ),
            key=lambda item: item["label"],
        )

    def _worker_options(self) -> list[dict[str, str]]:
        """List workers from the last successful account observation."""
        runtime = getattr(self.config_entry, "runtime_data", None)
        if runtime is None or getattr(runtime, "account", None) is None:
            return []
        if runtime.account.data is None:
            return []
        return sorted(
            (
                {"value": worker.worker_id, "label": worker.worker_id}
                for worker in runtime.account.data.workers
            ),
            key=lambda item: item["label"],
        )

    async def _async_save_worker_mapping(
        self, miner_id: str, worker_id: str
    ) -> tuple[str, str] | None:
        """Validate and persist one manual miner-to-worker relationship."""
        integration = self.hass.data.get(DOMAIN)
        runtime = getattr(self.config_entry, "runtime_data", None)
        account_id = self.config_entry.data.get(CONF_OCEAN_ACCOUNT_ID)
        if (
            runtime is None
            or runtime.account is None
            or runtime.account.data is None
            or integration is None
            or not isinstance(account_id, str)
        ):
            return ("base", "worker_assignment_unavailable")
        configured_miners = {
            entry.data[CONF_MINER_ID]
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if _provider_type(entry.data) == ENTRY_TYPE_MINER
            and isinstance(entry.data.get(CONF_MINER_ID), str)
        }
        if miner_id not in configured_miners:
            return (CONF_WORKER_MINER_ID, "unknown_miner")
        if not any(
            worker.worker_id == worker_id
            for worker in runtime.account.data.workers
            if worker.account_id == account_id
        ):
            return (CONF_WORKER_ID, "unknown_worker")
        if any(
            mapping.miner_id != miner_id
            and mapping.pool_id == "ocean"
            and mapping.account_id == account_id
            and mapping.worker_id == worker_id
            and mapping.source is WorkerMappingSource.MANUAL
            for mapping in integration.mappings.mappings
        ):
            return (CONF_WORKER_ID, "worker_already_assigned")
        await integration.mappings.async_set_manual(
            WorkerMapping(
                miner_id,
                "ocean",
                account_id,
                worker_id,
                WorkerMappingSource.MANUAL,
            ),
            replace=True,
        )
        return None


def _entry_title(identity: MinerIdentity) -> str:
    """Build a non-sensitive config entry title."""
    return f"{identity.model} ({identity.miner_id[-8:]})"


def _ocean_account_provider_id(account_id: str) -> str:
    """Build a stable OCEAN identity without exposing the account."""
    digest = sha256(account_id.encode()).hexdigest()[:24]
    return f"ocean-account:{digest}"


def _identity_data(host: str, identity: MinerIdentity) -> dict[str, str]:
    """Serialize only validated, necessary config entry fields."""
    return {
        CONF_PROVIDER_TYPE: ENTRY_TYPE_MINER,
        CONF_HOST: host.strip().rstrip("/"),
        CONF_MINER_ID: identity.miner_id,
        CONF_STABLE_HARDWARE_ID: identity.stable_hardware_id,
        CONF_IDENTITY_SOURCE: identity.identity_source,
        CONF_FIRMWARE_FAMILY: identity.firmware_family,
        CONF_MODEL: identity.model,
    }


def _provider_type(data: dict[str, Any]) -> str:
    """Read the provider type while retaining legacy entry compatibility."""
    return data.get(
        CONF_PROVIDER_TYPE,
        data.get(LEGACY_CONF_ENTRY_TYPE, ENTRY_TYPE_MINER),
    )


def _is_pool_account_type(provider_type: str) -> bool:
    """Recognize persisted pool accounts and legacy OCEAN entries."""
    return provider_type in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN)

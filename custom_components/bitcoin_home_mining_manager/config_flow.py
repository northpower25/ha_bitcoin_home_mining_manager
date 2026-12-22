"""UI configuration for Bitcoin Home Mining Manager."""

from __future__ import annotations

import logging
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from hashlib import sha256
from inspect import signature
from types import MappingProxyType
from typing import Any
from urllib.parse import urlsplit
from uuid import uuid4

import voluptuous as vol
from homeassistant import config_entries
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
    CONF_SETUP_MEMPOOL,
    CONF_SETUP_MINER,
    CONF_SETUP_POOL,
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
from .services.worker_matching import (
    match_ocean_pool_configurations,
    parse_ocean_pool_username,
)

_LOGGER = logging.getLogger(__name__)

PROVIDER_SCHEMA = vol.Schema(
    {
        vol.Required(
            CONF_PROVIDER_TYPE, default=ENTRY_TYPE_MINER
        ): selector.SelectSelector(
            {
                "options": [
                    ENTRY_TYPE_MINER,
                    ENTRY_TYPE_MEMPOOL,
                    ENTRY_TYPE_POOL_ACCOUNT,
                    ENTRY_TYPE_ENERGY,
                    ENTRY_TYPE_COMPLETE,
                ],
                "mode": "dropdown",
                "translation_key": "provider_type",
            }
        )
    }
)

MINER_SCHEMA = vol.Schema({vol.Required(CONF_HOST): selector.TextSelector()})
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

MEMPOOL_SCHEMA = vol.Schema(
    {
        vol.Required(
            CONF_MEMPOOL_BASE_URL, default="https://mempool.space"
        ): selector.TextSelector(),
        vol.Required(
            CONF_MEMPOOL_CURRENCIES, default=list(MEMPOOL_CURRENCIES)
        ): vol.All(cv.multi_select(MEMPOOL_CURRENCIES), vol.Length(min=1)),
    }
)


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
                return await self.async_step_complete()
            if provider_type == ENTRY_TYPE_ENERGY:
                return await self.async_step_energy()
            if provider_type in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN):
                return await self.async_step_ocean()
            return await self.async_step_miner()
        return self.async_show_form(step_id="user", data_schema=PROVIDER_SCHEMA)

    async def async_step_complete(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Select components for one connected setup session."""
        errors: dict[str, str] = {}
        if user_input is not None:
            self._complete_components = [
                step
                for field, step in (
                    (CONF_SETUP_MEMPOOL, "complete_mempool"),
                    (CONF_SETUP_MINER, "complete_miner"),
                    (CONF_SETUP_POOL, "complete_ocean"),
                )
                if user_input.get(field)
            ]
            self._complete_pending = []
            if not self._complete_components:
                errors["base"] = "no_components"
            else:
                return await self._async_next_complete_step()
        return self.async_show_form(
            step_id="complete",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_SETUP_MEMPOOL, default=True): bool,
                    vol.Required(CONF_SETUP_MINER, default=True): bool,
                    vol.Required(CONF_SETUP_POOL, default=True): bool,
                }
            ),
            errors=errors,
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

    async def async_step_complete_mempool(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Validate a Mempool source for the complete flow."""
        errors: dict[str, str] = {}
        if user_input is not None:
            base_url = str(user_input[CONF_MEMPOOL_BASE_URL])
            currencies = tuple(sorted(user_input[CONF_MEMPOOL_CURRENCIES]))
            try:
                normalized = normalize_base_url(base_url)
                provider = MempoolProvider(
                    async_get_clientsession(self.hass), normalized
                )
                await provider.async_get_prices(currencies)
            except ValueError:
                errors[CONF_MEMPOOL_BASE_URL] = "invalid_url"
            except BitcoinProviderError:
                errors["base"] = "cannot_connect"
            else:
                if self._mempool_url_is_configured(normalized):
                    return self.async_abort(reason="already_configured")
                self._complete_pending.append(
                    {
                        "entry_id": uuid4().hex,
                        "title": f"Mempool ({urlsplit(normalized).netloc})",
                        "unique_id": provider.provider_instance_id,
                        "data": {
                            CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
                            CONF_MEMPOOL_BASE_URL: normalized,
                            CONF_PROVIDER_INSTANCE_ID: provider.provider_instance_id,
                        },
                        "options": {
                            CONF_MEMPOOL_CURRENCIES: list(currencies),
                        },
                    }
                )
                return await self._async_next_complete_step()
        return self.async_show_form(
            step_id="complete_mempool", data_schema=MEMPOOL_SCHEMA, errors=errors
        )

    async def async_step_complete_miner(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Choose discovery or manual entry for a connected setup."""
        self._miner_complete = True
        return await self.async_step_miner(user_input)

    async def _async_complete_miner(self, host: str, snapshot: Any) -> FlowResult:
        """Store one validated miner until the final confirmation."""
        identity = snapshot.identity
        if any(
            entry.unique_id == identity.miner_id
            for entry in self.hass.config_entries.async_entries(DOMAIN)
        ):
            return self.async_abort(reason="already_configured")
        self._complete_pending.append(
            {
                "entry_id": uuid4().hex,
                "title": _entry_title(identity),
                "unique_id": identity.miner_id,
                "data": _identity_data(host, identity),
                "options": {},
                "miner_snapshot": snapshot,
            }
        )
        return await self._async_next_complete_step()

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
                if getattr(self, "_miner_complete", False):
                    return await self._async_complete_miner(host, snapshot)
                await self.async_set_unique_id(snapshot.identity.miner_id)
                await self._async_abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=_entry_title(snapshot.identity),
                    data=_identity_data(host, snapshot.identity),
                )
        return self.async_show_form(
            step_id="miner_manual", data_schema=MINER_SCHEMA, errors=errors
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
                if not results:
                    return await self.async_step_miner_no_results()
                else:
                    self._miner_discovery_results = results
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
            if getattr(self, "_miner_complete", False):
                return await self._async_complete_miner(result.host, result.snapshot)
            await self.async_set_unique_id(result.snapshot.identity.miner_id)
            await self._async_abort_if_unique_id_configured()
            return self.async_create_entry(
                title=_entry_title(result.snapshot.identity),
                data=_identity_data(result.host, result.snapshot.identity),
            )
        options = [
            {
                "value": result.host,
                "label": (
                    f"{result.snapshot.identity.model} · {result.host} · "
                    f"{'configured' if self._miner_id_is_configured(result) else 'new'}"
                ),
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

    async def async_step_complete_ocean(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Add one OCEAN account and use the selected Mempool source."""
        pending_mempool = next(
            (
                item
                for item in self._complete_pending
                if _provider_type(item["data"]) == ENTRY_TYPE_MEMPOOL
            ),
            None,
        )
        sources = [
            {"entry_id": source.entry_id, "title": source.title}
            for source in self._mempool_sources()
        ]
        if pending_mempool is not None:
            sources.append(
                {
                    "entry_id": pending_mempool["entry_id"],
                    "title": pending_mempool["title"],
                }
            )
        if not sources:
            return self.async_abort(reason="mempool_required")
        errors: dict[str, str] = {}
        if user_input is not None:
            source_id = str(user_input[CONF_OCEAN_MEMPOOL_ENTRY_ID])
            account_id = str(user_input[CONF_OCEAN_ACCOUNT_ID]).strip()
            if not any(source["entry_id"] == source_id for source in sources):
                errors[CONF_OCEAN_MEMPOOL_ENTRY_ID] = "unknown_source"
            elif not account_id or account_id != user_input[CONF_OCEAN_ACCOUNT_ID]:
                errors[CONF_OCEAN_ACCOUNT_ID] = "invalid_account_id"
            else:
                try:
                    workers = await self._async_validate_ocean_account(account_id)
                except MiningPoolProviderError:
                    errors["base"] = "cannot_connect"
                    workers = ()
                if errors:
                    return self.async_show_form(
                        step_id="complete_ocean",
                        data_schema=vol.Schema(
                            {
                                vol.Required(
                                    CONF_OCEAN_MEMPOOL_ENTRY_ID
                                ): selector.SelectSelector(
                                    {
                                        "options": [
                                            {
                                                "value": source["entry_id"],
                                                "label": source["title"],
                                            }
                                            for source in sources
                                        ],
                                        "mode": "dropdown",
                                    }
                                ),
                                vol.Required(
                                    CONF_OCEAN_ACCOUNT_ID, default=account_id
                                ): selector.TextSelector(),
                            }
                        ),
                        errors=errors,
                    )
                provider_id = _ocean_account_provider_id(account_id)
                if any(
                    entry.data.get(CONF_OCEAN_ACCOUNT_ID) == account_id
                    for entry in self.hass.config_entries.async_entries(DOMAIN)
                    if _is_pool_account_type(_provider_type(entry.data))
                ):
                    return self.async_abort(reason="already_configured")
                self._complete_pending.append(
                    {
                        "entry_id": uuid4().hex,
                        "title": f"OCEAN account ({provider_id[-8:]})",
                        "unique_id": provider_id,
                        "data": {
                            CONF_PROVIDER_TYPE: ENTRY_TYPE_POOL_ACCOUNT,
                            CONF_OCEAN_MEMPOOL_ENTRY_ID: source_id,
                            CONF_OCEAN_ACCOUNT_ID: account_id,
                            CONF_PROVIDER_INSTANCE_ID: provider_id,
                        },
                        "options": {},
                        "workers": workers,
                    }
                )
                return await self.async_step_complete_workers()
        fields = {
            vol.Required(CONF_OCEAN_MEMPOOL_ENTRY_ID): selector.SelectSelector(
                {
                    "options": [
                        {"value": source["entry_id"], "label": source["title"]}
                        for source in sources
                    ],
                    "mode": "dropdown",
                }
            ),
            self._detected_account_marker(): selector.TextSelector(),
        }
        return self.async_show_form(
            step_id="complete_ocean",
            data_schema=vol.Schema(fields),
            errors=errors,
            description_placeholders={
                "detected_account": self._detected_ocean_account() or "none"
            },
        )

    async def async_step_complete_summary(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Persist independent entries after the guided flow is confirmed."""
        if user_input is not None:
            if not user_input[CONF_COMPLETE_CONFIRM]:
                return await self.async_step_complete()
            existing_unique_ids = {
                entry.unique_id
                for entry in self.hass.config_entries.async_entries(DOMAIN)
                if entry.unique_id is not None
            }
            pending_unique_ids = [
                pending["unique_id"] for pending in self._complete_pending
            ]
            if len(set(pending_unique_ids)) != len(pending_unique_ids) or any(
                unique_id in existing_unique_ids for unique_id in pending_unique_ids
            ):
                return self.async_abort(reason="already_configured")
            final = self._complete_pending[-1]
            added_entry_ids: list[str] = []
            try:
                for pending in self._complete_pending[:-1]:
                    subentries = (
                        {"subentries_data": None}
                        if "subentries_data"
                        in signature(config_entries.ConfigEntry).parameters
                        else {}
                    )
                    entry = config_entries.ConfigEntry(
                        entry_id=pending["entry_id"],
                        domain=DOMAIN,
                        version=self.VERSION,
                        minor_version=1,
                        title=pending["title"],
                        data=pending["data"],
                        options=pending["options"],
                        source=config_entries.SOURCE_USER,
                        unique_id=pending["unique_id"],
                        discovery_keys=MappingProxyType({}),
                        **subentries,
                    )
                    await self.hass.config_entries.async_add(entry)
                    added_entry_ids.append(entry.entry_id)
            except Exception:
                for entry_id in reversed(added_entry_ids):
                    await self.hass.config_entries.async_remove(entry_id)
                return self.async_abort(reason="unknown")
            try:
                await self.async_set_unique_id(final["unique_id"])
                await self._async_abort_if_unique_id_configured()
            except Exception:
                for entry_id in reversed(added_entry_ids):
                    await self.hass.config_entries.async_remove(entry_id)
                raise
            integration = self.hass.data.get(DOMAIN)
            if integration is not None:
                for pending in self._complete_pending:
                    mapping = pending.get("mapping")
                    if isinstance(mapping, WorkerMapping):
                        if mapping.source is WorkerMappingSource.MANUAL:
                            await integration.mappings.async_set_manual(mapping)
                        else:
                            await integration.mappings.async_set_automatic(mapping)
            return self.async_create_entry(
                title=final["title"],
                data=final["data"],
                options=final["options"],
            )
        return self.async_show_form(
            step_id="complete_summary",
            data_schema=vol.Schema(
                {vol.Required(CONF_COMPLETE_CONFIRM, default=True): bool}
            ),
            description_placeholders={
                "components": ", ".join(
                    pending["title"] for pending in self._complete_pending
                ),
                "relationships": ", ".join(
                    f"{pending['mapping'].miner_id} → {pending['mapping'].worker_id}"
                    for pending in self._complete_pending
                    if isinstance(pending.get("mapping"), WorkerMapping)
                )
                or "none",
            },
        )

    async def async_step_complete_workers(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Review one unique automatic match or allow a manual assignment."""
        pool_pending = next(
            (
                item
                for item in reversed(self._complete_pending)
                if _is_pool_account_type(_provider_type(item["data"]))
            ),
            None,
        )
        miner_pending = [
            item
            for item in self._complete_pending
            if _provider_type(item["data"]) == ENTRY_TYPE_MINER
            and "miner_snapshot" in item
        ]
        if pool_pending is None or not miner_pending:
            return await self._async_next_complete_step()
        workers = pool_pending.get("workers", ())
        if not workers:
            return await self._async_next_complete_step()
        account_id = str(pool_pending["data"][CONF_OCEAN_ACCOUNT_ID])
        proposals = {
            item["unique_id"]: self._worker_match_proposal(item, workers, account_id)
            for item in miner_pending
        }
        unique_proposals = {
            miner_id: result.mapping.worker_id
            for miner_id, result in proposals.items()
            if result.matched and result.mapping is not None
        }
        if user_input is not None:
            miner_id = user_input.get(CONF_WORKER_MINER_ID)
            worker_id = user_input.get(CONF_WORKER_ID)
            if bool(miner_id) != bool(worker_id):
                errors = {
                    (
                        CONF_WORKER_MINER_ID if not miner_id else CONF_WORKER_ID
                    ): "incomplete_worker_mapping"
                }
                return self._complete_worker_form(
                    miner_pending, workers, unique_proposals, errors
                )
            if miner_id and worker_id:
                source = (
                    WorkerMappingSource.AUTOMATIC
                    if unique_proposals.get(str(miner_id)) == str(worker_id)
                    else WorkerMappingSource.MANUAL
                )
                pool_pending["mapping"] = WorkerMapping(
                    miner_id=str(miner_id),
                    pool_id="ocean",
                    account_id=account_id,
                    worker_id=str(worker_id),
                    mapping_source=source,
                    created_at=datetime.now(UTC),
                    validated_at=datetime.now(UTC),
                )
            return await self._async_next_complete_step()
        return self._complete_worker_form(miner_pending, workers, unique_proposals, {})

    def _complete_worker_form(
        self,
        miner_pending: list[dict[str, Any]],
        workers: tuple[Any, ...],
        proposals: dict[str, str],
        errors: dict[str, str],
    ) -> FlowResult:
        """Build the reviewable worker assignment form."""
        default_miner = miner_pending[0]["unique_id"] if len(proposals) == 1 else None
        default_worker = next(iter(proposals.values())) if len(proposals) == 1 else None
        miner_marker = (
            vol.Optional(CONF_WORKER_MINER_ID)
            if default_miner is None
            else vol.Optional(CONF_WORKER_MINER_ID, default=default_miner)
        )
        worker_marker = (
            vol.Optional(CONF_WORKER_ID)
            if default_worker is None
            else vol.Optional(CONF_WORKER_ID, default=default_worker)
        )
        return self.async_show_form(
            step_id="complete_workers",
            data_schema=vol.Schema(
                {
                    miner_marker: selector.SelectSelector(
                        {
                            "options": [
                                {
                                    "value": item["unique_id"],
                                    "label": item["title"],
                                }
                                for item in miner_pending
                            ],
                            "mode": "dropdown",
                        }
                    ),
                    worker_marker: selector.SelectSelector(
                        {
                            "options": [
                                {
                                    "value": worker.worker_id,
                                    "label": worker.worker_id,
                                }
                                for worker in workers
                            ],
                            "mode": "dropdown",
                        }
                    ),
                }
            ),
            errors=errors,
            description_placeholders={
                "automatic": (
                    ", ".join(
                        f"{miner_id} → {worker_id}"
                        for miner_id, worker_id in proposals.items()
                    )
                    or "none"
                )
            },
        )

    def _detected_ocean_account(self) -> str | None:
        """Return one unambiguous provider-specific account from pending miners."""
        accounts: set[str] = set()
        for pending in self._complete_pending:
            snapshot = pending.get("miner_snapshot")
            if snapshot is None:
                continue
            for configuration in snapshot.pool_configurations:
                identity = parse_ocean_pool_username(
                    configuration.host, configuration.username
                )
                if identity is not None:
                    accounts.add(identity[0])
        return next(iter(accounts)) if len(accounts) == 1 else None

    def _detected_account_marker(self) -> vol.Marker:
        """Prefill a detected account only when it is unambiguous."""
        account_id = self._detected_ocean_account()
        if account_id is None:
            return vol.Required(CONF_OCEAN_ACCOUNT_ID)
        return vol.Required(CONF_OCEAN_ACCOUNT_ID, default=account_id)

    @staticmethod
    def _worker_match_proposal(
        pending: dict[str, Any], workers: tuple[Any, ...], account_id: str
    ):
        """Return the conservative provider-specific worker proposal."""
        return match_ocean_pool_configurations(
            pending["unique_id"],
            pending["miner_snapshot"].pool_configurations,
            workers,
            account_id,
        )

    async def _async_next_complete_step(self) -> FlowResult:
        """Advance to the next selected component."""
        if self._complete_components:
            step = self._complete_components.pop(0)
            return await getattr(self, f"async_step_{step}")()
        return await self.async_step_complete_summary()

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
            return self.async_show_form(step_id="mempool", data_schema=MEMPOOL_SCHEMA)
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
            return self.async_create_entry(
                title=f"Mempool ({urlsplit(normalized).netloc})",
                data={
                    CONF_PROVIDER_TYPE: ENTRY_TYPE_MEMPOOL,
                    CONF_MEMPOOL_BASE_URL: normalized,
                    CONF_PROVIDER_INSTANCE_ID: provider.provider_instance_id,
                },
                options={CONF_MEMPOOL_CURRENCIES: list(currencies)},
            )
        return self.async_show_form(
            step_id="mempool", data_schema=MEMPOOL_SCHEMA, errors=errors
        )

    async def async_step_energy(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Start an independent read-only energy tariff profile."""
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
                    **user_input,
                    CONF_TARIFF_NAME: name,
                    CONF_TARIFF_CURRENCY: currency,
                }
                return await self.async_step_energy_source()
        return self.async_show_form(
            step_id="energy",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_TARIFF_NAME): selector.TextSelector(),
                    vol.Required(
                        CONF_TARIFF_TYPE, default=TARIFF_TYPE_FIXED
                    ): selector.SelectSelector(
                        {
                            "options": list(ENERGY_TARIFF_TYPES),
                            "mode": "dropdown",
                            "translation_key": "tariff_type",
                        }
                    ),
                    vol.Required(
                        CONF_TARIFF_CURRENCY, default="EUR"
                    ): selector.TextSelector(),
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
            validated = dict(user_input)
            if fixed:
                try:
                    price = Decimal(str(user_input[CONF_TARIFF_FIXED_PRICE]))
                except (InvalidOperation, KeyError):
                    errors[CONF_TARIFF_FIXED_PRICE] = "invalid_price"
                else:
                    if not price.is_finite():
                        errors[CONF_TARIFF_FIXED_PRICE] = "invalid_price"
                    else:
                        validated[CONF_TARIFF_FIXED_PRICE] = str(price)
            else:
                entity_id = str(user_input[CONF_TARIFF_PRICE_ENTITY])
                state = self.hass.states.get(entity_id)
                if state is None or state.state in ("unknown", "unavailable"):
                    errors[CONF_TARIFF_PRICE_ENTITY] = "energy_entity_unavailable"
                elif tariff_type == TARIFF_TYPE_DYNAMIC_INTERVALS and not isinstance(
                    state.attributes.get("prices")
                    or state.attributes.get("intervals")
                    or state.attributes.get("forecast"),
                    list,
                ):
                    errors[CONF_TARIFF_PRICE_ENTITY] = "invalid_interval_entity"
                elif tariff_type == TARIFF_TYPE_DYNAMIC_INTERVALS:
                    pass
                else:
                    try:
                        price = Decimal(state.state)
                    except InvalidOperation:
                        errors[CONF_TARIFF_PRICE_ENTITY] = "invalid_price"
                    else:
                        if not price.is_finite():
                            errors[CONF_TARIFF_PRICE_ENTITY] = "invalid_price"
                forecast = str(user_input.get(CONF_TARIFF_FORECAST_ENTITY) or "")
                if forecast and self.hass.states.get(forecast) is None:
                    errors[CONF_TARIFF_FORECAST_ENTITY] = "energy_entity_unavailable"
            fallback = user_input.get(CONF_TARIFF_FALLBACK_PRICE)
            if fallback not in (None, ""):
                try:
                    fallback_value = Decimal(str(fallback))
                except InvalidOperation:
                    errors[CONF_TARIFF_FALLBACK_PRICE] = "invalid_price"
                else:
                    if not fallback_value.is_finite():
                        errors[CONF_TARIFF_FALLBACK_PRICE] = "invalid_price"
                    else:
                        validated[CONF_TARIFF_FALLBACK_PRICE] = str(fallback_value)
            if not errors:
                self._energy_profile.update(validated)
                return await self.async_step_energy_assignment()
        schema: dict[Any, Any] = {}
        if fixed:
            schema[
                vol.Required(
                    CONF_TARIFF_FIXED_PRICE,
                    default=self._energy_profile.get(CONF_TARIFF_FIXED_PRICE, 0.28),
                )
            ] = vol.Coerce(float)
        else:
            schema[vol.Required(CONF_TARIFF_PRICE_ENTITY)] = selector.EntitySelector()
            schema[vol.Optional(CONF_TARIFF_FORECAST_ENTITY)] = (
                selector.EntitySelector()
            )
        schema[vol.Required(CONF_TARIFF_FALLBACK_ENABLED, default=False)] = (
            selector.BooleanSelector()
        )
        schema[vol.Optional(CONF_TARIFF_FALLBACK_PRICE)] = vol.Coerce(float)
        schema[vol.Required(CONF_ENERGY_MAX_DATA_AGE, default=900)] = vol.All(
            vol.Coerce(int), vol.Range(min=1, max=86_400)
        )
        return self.async_show_form(
            step_id="energy_source", data_schema=vol.Schema(schema), errors=errors
        )

    async def async_step_energy_assignment(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Select one deterministic assignment scope for the tariff."""
        errors: dict[str, str] = {}
        if user_input is not None:
            scope = str(user_input[CONF_ASSIGNMENT_SCOPE])
            target = str(user_input.get(CONF_ASSIGNMENT_TARGET_ID) or "").strip()
            miners = list(user_input.get(CONF_ENERGY_MINER_IDS, ()))
            if scope == "global":
                target = "global"
            elif not target:
                errors[CONF_ASSIGNMENT_TARGET_ID] = "missing_assignment_target"
            if scope == "miner" and not target and miners:
                target = miners[0]
            if not errors:
                self._energy_profile.update(
                    {
                        **user_input,
                        CONF_ASSIGNMENT_TARGET_ID: target,
                        CONF_ENERGY_MINER_IDS: miners,
                    }
                )
                return await self.async_step_energy_review()
        miner_options = [
            {"value": entry.data[CONF_MINER_ID], "label": entry.title}
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if _provider_type(entry.data) == ENTRY_TYPE_MINER
            and entry.data.get(CONF_MINER_ID)
        ]
        return self.async_show_form(
            step_id="energy_assignment",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_ASSIGNMENT_SCOPE, default="global"
                    ): selector.SelectSelector(
                        {
                            "options": ["global", "site", "group", "miner"],
                            "mode": "dropdown",
                            "translation_key": "assignment_scope",
                        }
                    ),
                    vol.Optional(CONF_ASSIGNMENT_TARGET_ID): selector.TextSelector(),
                    vol.Optional(CONF_ENERGY_MINER_IDS): selector.SelectSelector(
                        {
                            "options": miner_options,
                            "multiple": True,
                            "custom_value": True,
                            "mode": "dropdown",
                        }
                    ),
                    vol.Optional(CONF_ENERGY_SITE_ID): selector.TextSelector(),
                    vol.Required(CONF_ASSIGNMENT_PRIORITY, default=0): vol.Coerce(int),
                }
            ),
            errors=errors,
        )

    async def async_step_energy_review(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Create only a fully validated energy tariff entry."""
        if user_input is not None:
            if not user_input.get(CONF_COMPLETE_CONFIRM):
                return await self.async_step_energy_review()
            profile = self._energy_profile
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
                CONF_TARIFF_ENABLED: True,
            }
            return self.async_create_entry(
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
                    data_schema=self._ocean_source_schema(sources),
                    errors={CONF_OCEAN_MEMPOOL_ENTRY_ID: "unknown_source"},
                )
            raw_account_id = user_input[CONF_OCEAN_ACCOUNT_ID]
            account_id = str(raw_account_id).strip()
            if not account_id or account_id != raw_account_id:
                return self.async_show_form(
                    step_id="ocean",
                    data_schema=self._ocean_source_schema(sources),
                    errors={CONF_OCEAN_ACCOUNT_ID: "invalid_account_id"},
                )
            try:
                await self._async_validate_ocean_account(account_id)
            except MiningPoolProviderError:
                return self.async_show_form(
                    step_id="ocean",
                    data_schema=self._ocean_source_schema(sources),
                    errors={"base": "cannot_connect"},
                )
            return await self._async_create_ocean_entry(source, account_id)
        return self.async_show_form(
            step_id="ocean",
            data_schema=self._ocean_source_schema(sources),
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
        return self.async_create_entry(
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
        return sorted(
            (
                entry
                for entry in self.hass.config_entries.async_entries(DOMAIN)
                if _provider_type(entry.data) == ENTRY_TYPE_MEMPOOL
            ),
            key=lambda entry: (entry.title, entry.entry_id),
        )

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
            selected_type = str(
                user_input.get(CONF_TARIFF_TYPE)
                if user_input is not None
                else self.config_entry.options.get(
                    CONF_TARIFF_TYPE, self.config_entry.data[CONF_TARIFF_TYPE]
                )
            )
            fixed = selected_type in (
                TARIFF_TYPE_FIXED,
                TARIFF_TYPE_ISLAND_FIXED,
            )
            if user_input is not None:
                validated = dict(user_input)
                for price_field in (
                    CONF_TARIFF_FIXED_PRICE,
                    CONF_TARIFF_FALLBACK_PRICE,
                ):
                    value = user_input.get(price_field)
                    if value in (None, ""):
                        continue
                    try:
                        parsed = Decimal(str(value))
                    except InvalidOperation:
                        errors[price_field] = "invalid_price"
                    else:
                        if not parsed.is_finite():
                            errors[price_field] = "invalid_price"
                        else:
                            validated[price_field] = str(parsed)
                if user_input.get(CONF_TARIFF_FALLBACK_ENABLED) and not user_input.get(
                    CONF_TARIFF_FALLBACK_PRICE
                ):
                    errors[CONF_TARIFF_FALLBACK_PRICE] = "fallback_price_required"
                if fixed and user_input.get(CONF_TARIFF_FIXED_PRICE) in (None, ""):
                    errors[CONF_TARIFF_FIXED_PRICE] = "invalid_price"
                if not fixed and (
                    not user_input.get(CONF_TARIFF_PRICE_ENTITY)
                    or self.hass.states.get(str(user_input[CONF_TARIFF_PRICE_ENTITY]))
                    is None
                ):
                    errors[CONF_TARIFF_PRICE_ENTITY] = "energy_entity_unavailable"
                if not errors:
                    return self.async_create_entry(title="", data=validated)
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
                    default=self.config_entry.options.get(
                        CONF_TARIFF_NAME,
                        self.config_entry.data[CONF_TARIFF_NAME],
                    ),
                ): selector.TextSelector(),
                vol.Required(
                    CONF_TARIFF_ENABLED,
                    default=self.config_entry.options.get(
                        CONF_TARIFF_ENABLED,
                        self.config_entry.data.get(CONF_TARIFF_ENABLED, True),
                    ),
                ): selector.BooleanSelector(),
                vol.Required(
                    CONF_TARIFF_FALLBACK_ENABLED,
                    default=self.config_entry.options.get(
                        CONF_TARIFF_FALLBACK_ENABLED,
                        self.config_entry.data.get(CONF_TARIFF_FALLBACK_ENABLED, False),
                    ),
                ): selector.BooleanSelector(),
                vol.Optional(
                    CONF_TARIFF_FIXED_PRICE,
                    default=self.config_entry.options.get(
                        CONF_TARIFF_FIXED_PRICE,
                        self.config_entry.data.get(CONF_TARIFF_FIXED_PRICE),
                    ),
                ): vol.Any(None, vol.Coerce(float)),
                vol.Optional(CONF_TARIFF_PRICE_ENTITY): selector.EntitySelector(),
                vol.Optional(CONF_TARIFF_FORECAST_ENTITY): selector.EntitySelector(),
                vol.Optional(
                    CONF_TARIFF_FALLBACK_PRICE,
                    default=self.config_entry.options.get(
                        CONF_TARIFF_FALLBACK_PRICE,
                        self.config_entry.data.get(CONF_TARIFF_FALLBACK_PRICE),
                    ),
                ): vol.Any(None, vol.Coerce(float)),
                vol.Required(
                    CONF_ENERGY_MAX_DATA_AGE,
                    default=self.config_entry.options.get(
                        CONF_ENERGY_MAX_DATA_AGE,
                        self.config_entry.data.get(CONF_ENERGY_MAX_DATA_AGE, 900),
                    ),
                ): vol.All(vol.Coerce(int), vol.Range(min=1, max=86_400)),
                vol.Required(
                    CONF_ASSIGNMENT_SCOPE,
                    default=self.config_entry.options.get(
                        CONF_ASSIGNMENT_SCOPE,
                        self.config_entry.data[CONF_ASSIGNMENT_SCOPE],
                    ),
                ): selector.SelectSelector(
                    {
                        "options": ["global", "site", "group", "miner"],
                        "mode": "dropdown",
                        "translation_key": "assignment_scope",
                    }
                ),
                vol.Optional(
                    CONF_ASSIGNMENT_TARGET_ID,
                    default=self.config_entry.options.get(
                        CONF_ASSIGNMENT_TARGET_ID,
                        self.config_entry.data[CONF_ASSIGNMENT_TARGET_ID],
                    ),
                ): selector.TextSelector(),
                vol.Optional(
                    CONF_ENERGY_MINER_IDS,
                    default=self.config_entry.options.get(
                        CONF_ENERGY_MINER_IDS,
                        self.config_entry.data.get(CONF_ENERGY_MINER_IDS, []),
                    ),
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
            if user_input is not None:
                miner_id = user_input.pop(CONF_WORKER_MINER_ID, None)
                worker_id = user_input.pop(CONF_WORKER_ID, None)
                if bool(miner_id) != bool(worker_id):
                    error_field = (
                        CONF_WORKER_MINER_ID if not miner_id else CONF_WORKER_ID
                    )
                    errors[error_field] = "incomplete_worker_mapping"
                for field, _default in fields:
                    interval = user_input[field]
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
                    return self.async_create_entry(title="", data=user_input)
            return self.async_show_form(
                step_id="init",
                data_schema=vol.Schema(
                    {
                        vol.Required(
                            field,
                            default=self.config_entry.options.get(field, default),
                        ): vol.Coerce(int)
                        for field, default in fields
                    }
                    | {
                        vol.Optional(CONF_WORKER_MINER_ID): selector.SelectSelector(
                            {
                                "options": self._miner_options(),
                                "mode": "dropdown",
                            }
                        ),
                        vol.Optional(CONF_WORKER_ID): selector.SelectSelector(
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
                            default=self.config_entry.options.get(
                                CONF_MEMPOOL_CURRENCIES, list(MEMPOOL_CURRENCIES)
                            ),
                        ): vol.All(
                            cv.multi_select(MEMPOOL_CURRENCIES),
                            vol.Length(min=1),
                        ),
                        vol.Required(
                            CONF_MEMPOOL_PRICE_INTERVAL,
                            default=self.config_entry.options.get(
                                CONF_MEMPOOL_PRICE_INTERVAL,
                                DEFAULT_MEMPOOL_PRICE_INTERVAL,
                            ),
                        ): vol.Coerce(int),
                        vol.Required(
                            CONF_MEMPOOL_NETWORK_INTERVAL,
                            default=self.config_entry.options.get(
                                CONF_MEMPOOL_NETWORK_INTERVAL,
                                DEFAULT_MEMPOOL_NETWORK_INTERVAL,
                            ),
                        ): vol.Coerce(int),
                        vol.Required(
                            CONF_MEMPOOL_DIFFICULTY_INTERVAL,
                            default=self.config_entry.options.get(
                                CONF_MEMPOOL_DIFFICULTY_INTERVAL,
                                DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL,
                            ),
                        ): vol.Coerce(int),
                        vol.Required(
                            CONF_MEMPOOL_ENABLE_NETWORK,
                            default=self.config_entry.options.get(
                                CONF_MEMPOOL_ENABLE_NETWORK, True
                            ),
                        ): selector.BooleanSelector(),
                    }
                ),
                errors=errors,
            )

        if user_input is not None:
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
                        default=self.config_entry.options.get(
                            CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL
                        ),
                    ): vol.Coerce(int),
                    vol.Required(
                        CONF_MINER_DISCOVERY_NETWORK,
                        default=self.config_entry.options.get(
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

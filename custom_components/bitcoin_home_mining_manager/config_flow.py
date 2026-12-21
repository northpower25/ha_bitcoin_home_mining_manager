"""UI configuration for Bitcoin Home Mining Manager."""

from __future__ import annotations

import logging
from hashlib import sha256
from typing import Any
from urllib.parse import urlsplit

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .adapters import AxeOSAdapter
from .adapters.bitcoin import MempoolProvider, normalize_base_url
from .adapters.bitcoin.base import BitcoinProviderError
from .const import (
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_IDENTITY_SOURCE,
    CONF_MEMPOOL_BASE_URL,
    CONF_MEMPOOL_CURRENCIES,
    CONF_MEMPOOL_DIFFICULTY_INTERVAL,
    CONF_MEMPOOL_ENABLE_NETWORK,
    CONF_MEMPOOL_NETWORK_INTERVAL,
    CONF_MEMPOOL_PRICE_INTERVAL,
    CONF_MINER_ID,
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
    CONF_STABLE_HARDWARE_ID,
    DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL,
    DEFAULT_MEMPOOL_NETWORK_INTERVAL,
    DEFAULT_MEMPOOL_PRICE_INTERVAL,
    DEFAULT_OCEAN_ACCOUNT_INTERVAL,
    DEFAULT_OCEAN_POOL_BLOCKS_INTERVAL,
    DEFAULT_OCEAN_POOL_HISTORY_INTERVAL,
    DEFAULT_OCEAN_POOL_INFO_INTERVAL,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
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
)
from .models import (
    MinerConnectionError,
    MinerIdentity,
    MinerIdentityConflictError,
    MinerProtocolError,
    MinerTimeoutError,
    MinerUnsupportedFirmwareError,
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
                ],
                "mode": "dropdown",
                "translation_key": "provider_type",
            }
        )
    }
)

MINER_SCHEMA = vol.Schema({vol.Required(CONF_HOST): selector.TextSelector()})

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

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Select which independent provider type to configure."""
        if user_input is not None:
            provider_type = _provider_type(user_input)
            _LOGGER.debug("Selected setup path: %s", provider_type)
            if provider_type == ENTRY_TYPE_MEMPOOL:
                return await self.async_step_mempool()
            if provider_type in (ENTRY_TYPE_POOL_ACCOUNT, ENTRY_TYPE_OCEAN):
                return await self.async_step_ocean()
            return await self.async_step_miner()
        return self.async_show_form(step_id="user", data_schema=PROVIDER_SCHEMA)

    async def async_step_miner(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Validate and save one AxeOS miner."""
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                identity = await self._async_probe(user_input[CONF_HOST])
            except MinerTimeoutError:
                _LOGGER.debug("Miner validation failed: timeout")
                errors["base"] = "cannot_connect"
            except MinerConnectionError:
                _LOGGER.debug("Miner validation failed: connection")
                errors["base"] = "cannot_connect"
            except MinerUnsupportedFirmwareError:
                _LOGGER.debug("Miner validation failed: unsupported firmware")
                errors["base"] = "unsupported_firmware"
            except MinerProtocolError:
                _LOGGER.debug("Miner validation failed: invalid response")
                errors["base"] = "invalid_response"
            except Exception as err:
                _LOGGER.debug(
                    "Miner validation failed unexpectedly: %s",
                    type(err).__name__,
                )
                errors["base"] = "unknown"
            else:
                _LOGGER.debug("Miner provider validation succeeded")
                await self.async_set_unique_id(identity.miner_id)
                await self._async_abort_if_unique_id_configured()
                _LOGGER.debug("Creating %s config entry", ENTRY_TYPE_MINER)
                return self.async_create_entry(
                    title=_entry_title(identity),
                    data=_identity_data(user_input[CONF_HOST], identity),
                )
        return self.async_show_form(
            step_id="miner", data_schema=MINER_SCHEMA, errors=errors
        )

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
            account_id = str(user_input[CONF_OCEAN_ACCOUNT_ID]).strip()
            if not account_id or account_id != user_input[CONF_OCEAN_ACCOUNT_ID]:
                return self.async_show_form(
                    step_id="ocean",
                    data_schema=self._ocean_source_schema(sources),
                    errors={CONF_OCEAN_ACCOUNT_ID: "invalid_account_id"},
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
            account_id = entry.data.get(CONF_OCEAN_ACCOUNT_ID)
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
                        sources, include_account=False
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
            title = (
                f"OCEAN account ({_ocean_account_provider_id(account_id)[-8:]})"
                if isinstance(account_id, str)
                else f"OCEAN pool ({source.title or 'Mempool'})"
            )
            self.hass.config_entries.async_update_entry(
                entry,
                title=title,
                data={**entry.data, CONF_OCEAN_MEMPOOL_ENTRY_ID: source.entry_id},
            )
            await self.hass.config_entries.async_reload(entry.entry_id)
            return self.async_abort(reason="reconfigure_successful")
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=self._ocean_source_schema(sources, include_account=False),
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
    ) -> vol.Schema:
        """Build a non-credential Mempool source selector."""
        fields: dict[vol.Marker, Any] = {
            vol.Required(CONF_OCEAN_MEMPOOL_ENTRY_ID): selector.SelectSelector(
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
            fields[vol.Required(CONF_OCEAN_ACCOUNT_ID)] = selector.TextSelector()
        return vol.Schema(fields)

    async def _async_probe(self, host: str) -> MinerIdentity:
        """Probe the only implemented firmware family."""
        return await AxeOSAdapter(
            async_get_clientsession(self.hass), host
        ).async_probe()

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
                for field, _default in fields:
                    interval = user_input[field]
                    maximum = (
                        MAX_OCEAN_ACCOUNT_INTERVAL
                        if field == CONF_OCEAN_ACCOUNT_INTERVAL
                        else MAX_OCEAN_POOL_INTERVAL
                    )
                    if not MIN_OCEAN_POOL_INTERVAL <= interval <= maximum:
                        errors[field] = "invalid_ocean_scan_interval"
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
            if MIN_SCAN_INTERVAL <= interval <= MAX_SCAN_INTERVAL:
                return self.async_create_entry(title="", data=user_input)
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
                    ): vol.Coerce(int)
                }
            ),
            errors=errors,
        )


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

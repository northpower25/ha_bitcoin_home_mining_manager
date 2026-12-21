"""UI configuration for Bitcoin Home Mining Manager."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .adapters import AxeOSAdapter
from .const import (
    CONF_FIRMWARE_FAMILY,
    CONF_HOST,
    CONF_IDENTITY_SOURCE,
    CONF_MINER_ID,
    CONF_MODEL,
    CONF_SCAN_INTERVAL,
    CONF_STABLE_HARDWARE_ID,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    FIRMWARE_AXEOS,
    MAX_SCAN_INTERVAL,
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

HOST_SCHEMA = vol.Schema({vol.Required(CONF_HOST): str})


class BitcoinMiningConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle UI setup and host reconfiguration."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Collect and validate an AxeOS endpoint."""
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                identity = await self._async_probe(user_input[CONF_HOST])
            except MinerTimeoutError:
                errors["base"] = "cannot_connect"
            except MinerConnectionError:
                errors["base"] = "cannot_connect"
            except MinerUnsupportedFirmwareError:
                errors["base"] = "unsupported_firmware"
            except MinerProtocolError:
                errors["base"] = "invalid_response"
            except Exception:
                errors["base"] = "unknown"
            else:
                await self.async_set_unique_id(identity.miner_id)
                await self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=_entry_title(identity),
                    data=_identity_data(user_input[CONF_HOST], identity),
                )
        return self.async_show_form(
            step_id="user", data_schema=HOST_SCHEMA, errors=errors
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Change a configured miner's host while preserving its identity."""
        errors: dict[str, str] = {}
        entry = self.hass.config_entries.async_get_entry(
            self.context["entry_id"]
        )
        if entry is None:
            return self.async_abort(reason="unknown")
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
                {
                    vol.Required(
                        CONF_HOST, default=entry.data.get(CONF_HOST, "")
                    ): str
                }
            ),
            errors=errors,
        )

    async def _async_probe(self, host: str) -> MinerIdentity:
        """Probe the only implemented firmware family."""
        return await AxeOSAdapter(
            async_get_clientsession(self.hass), host
        ).async_probe()

    @staticmethod
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> BitcoinMiningOptionsFlow:
        """Return the options flow."""
        return BitcoinMiningOptionsFlow(config_entry)


class BitcoinMiningOptionsFlow(config_entries.OptionsFlow):
    """Configure polling without changing the device identity."""

    def __init__(self, config_entry: config_entries.ConfigEntry) -> None:
        """Initialize from the config entry."""
        self.config_entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Validate and save the polling interval."""
        errors: dict[str, str] = {}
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


def _identity_data(host: str, identity: MinerIdentity) -> dict[str, str]:
    """Serialize only validated, necessary config entry fields."""
    return {
        CONF_HOST: host.strip().rstrip("/"),
        CONF_MINER_ID: identity.miner_id,
        CONF_STABLE_HARDWARE_ID: identity.stable_hardware_id,
        CONF_IDENTITY_SOURCE: identity.identity_source,
        CONF_FIRMWARE_FAMILY: identity.firmware_family,
        CONF_MODEL: identity.model,
    }

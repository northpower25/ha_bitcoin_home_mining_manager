"""Read-only WebSocket API for the mining dashboard."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.components.websocket_api.const import (
    ERR_HOME_ASSISTANT_ERROR,
    ERR_NOT_FOUND,
)
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN
from .services.dashboard_snapshot import (
    build_dashboard_snapshot,
    dashboard_coordinators,
)

_COMMAND_PREFIX = f"{DOMAIN}/dashboard"
_REGISTERED_KEY = f"{DOMAIN}_websocket_registered"
_SUBSCRIPTION_COUNT_KEY = f"{DOMAIN}_dashboard_subscription_count"
_LAST_SNAPSHOT_KEY = f"{DOMAIN}_dashboard_last_snapshot"
EVENT_DASHBOARD_ENTRIES_CHANGED = f"{DOMAIN}_dashboard_entries_changed"


def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register dashboard commands once for this Home Assistant instance."""
    if hass.data.get(_REGISTERED_KEY):
        return
    for handler in (
        websocket_get_dashboard,
        websocket_get_miners,
        websocket_get_miner,
        websocket_get_pools,
        websocket_get_network,
        websocket_get_energy,
        websocket_subscribe_dashboard,
        websocket_unsubscribe_dashboard,
    ):
        websocket_api.async_register_command(hass, handler)
    hass.data[_REGISTERED_KEY] = True


@callback
def async_dashboard_entries_changed(hass: HomeAssistant) -> None:
    """Notify dashboard subscriptions after entry lifecycle changes."""
    hass.bus.async_fire(EVENT_DASHBOARD_ENTRIES_CHANGED)


def _send_snapshot(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any], key: str
) -> None:
    """Build and send one validated response."""
    try:
        snapshot = build_dashboard_snapshot(hass)
    except (AttributeError, TypeError, ValueError, OverflowError):
        connection.logger.exception("Unable to build dashboard snapshot")
        connection.send_error(
            msg["id"], ERR_HOME_ASSISTANT_ERROR, "Dashboard data is unavailable."
        )
        return
    connection.send_result(
        msg["id"],
        snapshot.as_dict() if key == "dashboard" else snapshot.section(key),
    )
    hass.data[_LAST_SNAPSHOT_KEY] = snapshot.generated_at


@websocket_api.websocket_command({vol.Required("type"): f"{_COMMAND_PREFIX}/get"})
@callback
def websocket_get_dashboard(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the complete coordinator-backed dashboard."""
    _send_snapshot(hass, connection, msg, "dashboard")


@websocket_api.websocket_command({vol.Required("type"): f"{_COMMAND_PREFIX}/miners"})
@callback
def websocket_get_miners(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return all currently loaded miners."""
    _send_snapshot(hass, connection, msg, "miners")


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{_COMMAND_PREFIX}/miner",
        vol.Required("miner_id"): vol.All(str, vol.Length(min=1)),
    }
)
@callback
def websocket_get_miner(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return one miner without exposing endpoint details."""
    try:
        snapshot = build_dashboard_snapshot(hass)
    except (AttributeError, TypeError, ValueError, OverflowError):
        connection.logger.exception("Unable to build dashboard miner snapshot")
        connection.send_error(
            msg["id"], ERR_HOME_ASSISTANT_ERROR, "Dashboard data is unavailable."
        )
        return
    result = snapshot.section("miner", miner_id=msg["miner_id"])
    if result["miner"] is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Miner not found.")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): f"{_COMMAND_PREFIX}/pools"})
@callback
def websocket_get_pools(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return privacy-filtered pool projections."""
    _send_snapshot(hass, connection, msg, "pools")


@websocket_api.websocket_command({vol.Required("type"): f"{_COMMAND_PREFIX}/network"})
@callback
def websocket_get_network(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return current Bitcoin network projections."""
    _send_snapshot(hass, connection, msg, "network")


@websocket_api.websocket_command({vol.Required("type"): f"{_COMMAND_PREFIX}/energy"})
@callback
def websocket_get_energy(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return current read-only energy projections."""
    _send_snapshot(hass, connection, msg, "energy")


@websocket_api.websocket_command({vol.Required("type"): f"{_COMMAND_PREFIX}/subscribe"})
@callback
def websocket_subscribe_dashboard(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Subscribe one authenticated WebSocket to coordinator changes."""
    previous = connection.subscriptions.pop(msg["id"], None)
    if previous is not None:
        previous()
    removers: list[Callable[[], None]] = []

    @callback
    def reconcile_coordinators() -> None:
        """Refresh listeners when config entries are loaded or unloaded."""
        nonlocal removers
        for remove in removers:
            remove()
        removers = [
            coordinator.async_add_listener(
                lambda: _send_subscription_event(hass, connection, msg["id"])
            )
            for coordinator in dashboard_coordinators(hass)
        ]

    @callback
    def entries_changed(_event: Any) -> None:
        """Reconcile listeners and publish the new entry inventory."""
        reconcile_coordinators()
        _send_subscription_event(hass, connection, msg["id"])

    reconcile_coordinators()
    remove_lifecycle_listener = hass.bus.async_listen(
        EVENT_DASHBOARD_ENTRIES_CHANGED, entries_changed
    )

    @callback
    def unsubscribe() -> None:
        """Remove every coordinator listener for this subscription."""
        nonlocal active
        if active:
            active = False
            hass.data[_SUBSCRIPTION_COUNT_KEY] = max(
                0, hass.data.get(_SUBSCRIPTION_COUNT_KEY, 1) - 1
            )
        remove_lifecycle_listener()
        for remove in removers:
            remove()

    active = True
    hass.data[_SUBSCRIPTION_COUNT_KEY] = (
        hass.data.get(_SUBSCRIPTION_COUNT_KEY, 0) + 1
    )
    connection.subscriptions[msg["id"]] = unsubscribe
    try:
        snapshot = build_dashboard_snapshot(hass)
    except (AttributeError, TypeError, ValueError, OverflowError):
        unsubscribe()
        connection.subscriptions.pop(msg["id"], None)
        connection.logger.exception("Unable to initialize dashboard subscription")
        connection.send_error(
            msg["id"], ERR_HOME_ASSISTANT_ERROR, "Dashboard data is unavailable."
        )
        return
    connection.send_result(msg["id"], snapshot.as_dict())
    hass.data[_LAST_SNAPSHOT_KEY] = snapshot.generated_at


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{_COMMAND_PREFIX}/unsubscribe",
        vol.Required("subscription"): vol.All(int, vol.Range(min=1)),
    }
)
@callback
def websocket_unsubscribe_dashboard(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Explicitly remove a dashboard coordinator subscription."""
    remove: Callable[[], None] | None = connection.subscriptions.pop(
        msg["subscription"], None
    )
    if remove is None:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Subscription not found.")
        return
    remove()
    connection.send_result(msg["id"])


@callback
def _send_subscription_event(
    hass: HomeAssistant, connection: ActiveConnection, subscription: int
) -> None:
    """Push a fresh coordinator-only snapshot."""
    try:
        snapshot = build_dashboard_snapshot(hass)
    except (AttributeError, TypeError, ValueError, OverflowError):
        connection.logger.exception("Unable to update dashboard subscription")
        return
    connection.send_message(
        websocket_api.event_message(subscription, snapshot.as_dict())
    )
    hass.data[_LAST_SNAPSHOT_KEY] = snapshot.generated_at

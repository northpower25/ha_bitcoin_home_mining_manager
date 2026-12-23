"""Global dashboard frontend registration."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.frontend import (
    DATA_PANELS,
    add_extra_js_url,
    async_register_built_in_panel,
)
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import DOMAIN

FRONTEND_VERSION = 6
DASHBOARD_JS_URL = f"/{DOMAIN}/v{FRONTEND_VERSION}/mining-dashboard.js"
CARD_JS_URL = f"/{DOMAIN}/v{FRONTEND_VERSION}/mining-card.js"
PANEL_URL_PATH = "bitcoin-mining"
_REGISTERED_KEY = f"{DOMAIN}_frontend_registered"


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Register static artifacts and the shared panel once per HA instance."""
    if hass.data.get(_REGISTERED_KEY):
        return
    if DATA_PANELS not in hass.data or not hasattr(hass, "http"):
        return

    integration_dir = Path(__file__).parent
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                DASHBOARD_JS_URL,
                str(integration_dir / "frontend" / "dist" / "mining-dashboard.js"),
                True,
            ),
            StaticPathConfig(
                CARD_JS_URL,
                str(integration_dir / "frontend" / "dist" / "mining-card.js"),
                True,
            ),
        ]
    )
    add_extra_js_url(hass, CARD_JS_URL)

    panels = hass.data.get(DATA_PANELS, {})
    if PANEL_URL_PATH not in panels:
        async_register_built_in_panel(
            hass,
            component_name="custom",
            sidebar_title="Bitcoin Mining",
            sidebar_icon="mdi:bitcoin",
            frontend_url_path=PANEL_URL_PATH,
            config={
                "_panel_custom": {
                    "name": "mining-dashboard",
                    "embed_iframe": False,
                    "trust_external_script": False,
                    "module_url": DASHBOARD_JS_URL,
                    "js_url": DASHBOARD_JS_URL,
                }
            },
        )
    hass.data[_REGISTERED_KEY] = True

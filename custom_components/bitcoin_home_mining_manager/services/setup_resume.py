"""Home Assistant storage and reconciliation for guided setup plans."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from ..const import DOMAIN
from ..models.setup_plan import SETUP_PLAN_SCHEMA_VERSION, SetupPlan

_LOGGER = logging.getLogger(__name__)


class SetupPlanStore:
    """Persist exactly one sanitized plan outside provider config entries."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store[dict[str, Any]] = Store(
            hass, SETUP_PLAN_SCHEMA_VERSION, f"{DOMAIN}.setup_plan"
        )

    async def async_load(self) -> SetupPlan | None:
        """Load the plan, safely discarding malformed or obsolete state."""
        payload = await self._store.async_load()
        if payload is None:
            return None
        try:
            return SetupPlan.from_dict(payload)
        except (KeyError, TypeError, ValueError):
            _LOGGER.warning("Discarded invalid persisted guided setup plan")
            return None

    async def async_save(self, plan: SetupPlan) -> None:
        """Persist only the plan's allow-listed model representation."""
        await self._store.async_save(plan.to_dict())

    async def async_clear(self) -> None:
        """Discard setup progress without touching provider entries."""
        await self._store.async_remove()

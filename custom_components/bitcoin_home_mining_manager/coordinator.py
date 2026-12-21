"""Per-miner Home Assistant data update coordinator."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .adapters import MinerAdapter
from .const import DEFAULT_SCAN_INTERVAL, DOMAIN, MAX_SCAN_INTERVAL, MIN_SCAN_INTERVAL
from .models import (
    MinerConnectionError,
    MinerIdentityConflictError,
    MinerInvalidDataError,
    MinerProtocolError,
    MinerSnapshot,
    MinerTimeoutError,
    MinerUnsupportedFirmwareError,
)


class MinerDataUpdateCoordinator(DataUpdateCoordinator[MinerSnapshot]):
    """Poll exactly one miner without overlapping requests."""

    def __init__(
        self,
        hass: HomeAssistant,
        adapter: MinerAdapter,
        miner_id: str,
        scan_interval: int = DEFAULT_SCAN_INTERVAL,
    ) -> None:
        """Initialize a serialized coordinator."""
        if not MIN_SCAN_INTERVAL <= scan_interval <= MAX_SCAN_INTERVAL:
            raise ValueError("scan interval is outside the supported range")
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{miner_id}"),
            name=f"{DOMAIN}:{miner_id}",
            update_interval=timedelta(seconds=scan_interval),
        )
        self.adapter = adapter
        self.expected_miner_id = miner_id
        self.last_successful_update: datetime | None = None
        self.last_error_class: str | None = None

    async def _async_update_data(self) -> MinerSnapshot:
        """Fetch one snapshot and translate expected provider errors."""
        try:
            snapshot = await self.adapter.async_get_snapshot()
            if snapshot.identity.miner_id != self.expected_miner_id:
                raise MinerIdentityConflictError(
                    "endpoint now identifies a different miner"
                )
        except (
            MinerTimeoutError,
            MinerConnectionError,
            MinerIdentityConflictError,
            MinerProtocolError,
            MinerUnsupportedFirmwareError,
            MinerInvalidDataError,
        ) as err:
            self.last_error_class = type(err).__name__
            raise UpdateFailed(type(err).__name__) from err
        except Exception as err:
            self.last_error_class = type(err).__name__
            raise UpdateFailed("unexpected miner update failure") from err
        self.last_successful_update = datetime.now(UTC)
        self.last_error_class = None
        return snapshot

    @property
    def configured_scan_interval(self) -> int:
        """Return the configured polling interval in seconds."""
        if self.update_interval is None:
            return DEFAULT_SCAN_INTERVAL
        return int(self.update_interval.total_seconds())

    @property
    def has_recent_data(self) -> bool:
        """Retain validated data through two configured polling intervals."""
        if self.data is None or self.last_successful_update is None:
            return False
        return datetime.now(UTC) - self.last_successful_update <= (
            timedelta(seconds=self.configured_scan_interval * 2)
        )

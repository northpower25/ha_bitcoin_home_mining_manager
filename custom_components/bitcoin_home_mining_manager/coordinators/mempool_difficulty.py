"""Difficulty adjustment coordinator."""

from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from ..adapters.bitcoin.base import BitcoinProvider, BitcoinProviderError
from ..const import DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL, DOMAIN
from ..models.bitcoin_network import BitcoinDifficultySnapshot


class MempoolDifficultyCoordinator(DataUpdateCoordinator[BitcoinDifficultySnapshot]):
    """Poll retarget estimates on an independent cycle."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: BitcoinProvider,
        provider_id: str,
        interval: int = DEFAULT_MEMPOOL_DIFFICULTY_INTERVAL,
    ) -> None:
        """Initialize the difficulty coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}"),
            name=f"{DOMAIN}:{provider_id}:difficulty",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider

    async def _async_update_data(self) -> BitcoinDifficultySnapshot:
        """Fetch one retarget snapshot."""
        try:
            return await self.provider.async_get_difficulty()
        except BitcoinProviderError as err:
            raise UpdateFailed(type(err).__name__) from err

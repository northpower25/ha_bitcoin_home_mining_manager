"""Bitcoin network coordinator."""

from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from ..adapters.bitcoin.base import BitcoinProvider, BitcoinProviderError
from ..const import DEFAULT_MEMPOOL_NETWORK_INTERVAL, DOMAIN
from ..models.bitcoin_network import BitcoinNetworkSnapshot


class MempoolNetworkCoordinator(DataUpdateCoordinator[BitcoinNetworkSnapshot]):
    """Poll height, hashrate and difficulty on an independent cycle."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: BitcoinProvider,
        provider_id: str,
        interval: int = DEFAULT_MEMPOOL_NETWORK_INTERVAL,
    ) -> None:
        """Initialize the network coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}"),
            name=f"{DOMAIN}:{provider_id}:network",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider

    async def _async_update_data(self) -> BitcoinNetworkSnapshot:
        """Fetch one network snapshot."""
        try:
            return await self.provider.async_get_network()
        except BitcoinProviderError as err:
            raise UpdateFailed(type(err).__name__) from err

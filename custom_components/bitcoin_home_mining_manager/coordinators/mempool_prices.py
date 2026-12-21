"""BTC fiat price coordinator."""

from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from ..adapters.bitcoin.base import BitcoinProvider, BitcoinProviderError
from ..const import DEFAULT_MEMPOOL_PRICE_INTERVAL, DOMAIN
from ..models.bitcoin_price import BitcoinPriceSnapshot


class MempoolPricesCoordinator(DataUpdateCoordinator[BitcoinPriceSnapshot]):
    """Poll configured fiat prices on an independent cycle."""

    def __init__(
        self,
        hass: HomeAssistant,
        provider: BitcoinProvider,
        currencies: tuple[str, ...],
        provider_id: str,
        interval: int = DEFAULT_MEMPOOL_PRICE_INTERVAL,
    ) -> None:
        """Initialize the prices coordinator."""
        super().__init__(
            hass,
            logger=__import__("logging").getLogger(f"{__name__}.{provider_id}"),
            name=f"{DOMAIN}:{provider_id}:prices",
            update_interval=timedelta(seconds=interval),
        )
        self.provider = provider
        self.currencies = currencies

    async def _async_update_data(self) -> BitcoinPriceSnapshot:
        """Fetch one selected-currency snapshot."""
        try:
            return await self.provider.async_get_prices(self.currencies)
        except BitcoinProviderError as err:
            raise UpdateFailed(type(err).__name__) from err

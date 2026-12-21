"""Explicitly unsupported OCEAN worker/account provider."""

from ...models.pool import PoolCapabilitySet, PoolContractStatus
from ...models.pool_account import PoolAccountSnapshot
from ...models.pool_worker import PoolWorkerSnapshot
from .base import MiningPoolUnsupportedError, MiningWorkerProvider

CONTRACT_UNVERIFIED = "CONTRACT_UNVERIFIED"
UNSUPPORTED_REASON = "OCEAN worker/account API is CONTRACT_UNVERIFIED and UNSUPPORTED"


class OceanWorkerProvider(MiningWorkerProvider):
    """Refuse worker API calls rather than inventing an endpoint or parser."""

    capabilities = PoolCapabilitySet(
        account=PoolContractStatus.UNSUPPORTED,
        workers=PoolContractStatus.UNSUPPORTED,
    )

    async def async_get_account(self, account_id: str) -> PoolAccountSnapshot:
        """Reject account access because no verified public contract exists."""
        raise MiningPoolUnsupportedError(UNSUPPORTED_REASON)

    async def async_get_workers(
        self, account_id: str
    ) -> tuple[PoolWorkerSnapshot, ...]:
        """Reject worker access because no verified public contract exists."""
        raise MiningPoolUnsupportedError(UNSUPPORTED_REASON)

    async def async_close(self) -> None:
        """No resources are owned by the unsupported provider."""


OceanWorkerAdapter = OceanWorkerProvider

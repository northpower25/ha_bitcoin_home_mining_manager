"""OCEAN worker contracts are deliberately unsupported."""

import pytest

from custom_components.bitcoin_home_mining_manager.adapters.pools import (
    MiningPoolUnsupportedError,
    OceanWorkerProvider,
)
from custom_components.bitcoin_home_mining_manager.models import PoolContractStatus


async def test_ocean_worker_account_calls_are_explicitly_unsupported() -> None:
    provider = OceanWorkerProvider()

    assert provider.capabilities.workers is PoolContractStatus.UNSUPPORTED
    with pytest.raises(MiningPoolUnsupportedError, match="CONTRACT_UNVERIFIED"):
        await provider.async_get_account("synthetic-account")
    with pytest.raises(MiningPoolUnsupportedError, match="UNSUPPORTED"):
        await provider.async_get_workers("synthetic-account")

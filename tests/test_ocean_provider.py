"""OCEAN provider tests with no live network."""

import json
from pathlib import Path

import pytest
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.mempool import (
    MempoolProvider,
)
from custom_components.bitcoin_home_mining_manager.adapters.pools import (
    MiningPoolProtocolError,
    OceanPoolProvider,
)

FIXTURES = Path(__file__).parent / "fixtures" / "ocean"
BASE_URL = "https://mempool.invalid"


def fixture(name: str) -> object:
    return json.loads((FIXTURES / name).read_text())


async def test_ocean_reuses_mempool_cache_and_documented_endpoints(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pools/3d", json=fixture("pools_3d.json")
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pool/ocean", json=fixture("pool.json")
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pool/ocean/hashrate",
        json=fixture("hashrate.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/api/v1/mining/pool/ocean/blocks",
        json=fixture("blocks.json"),
    )
    mempool = MempoolProvider(async_get_clientsession(hass), BASE_URL)
    provider = OceanPoolProvider(mempool)

    info = await provider.async_get_pool_info()
    history = await provider.async_get_pool_history()
    blocks = await provider.async_get_recent_blocks()
    await provider.async_get_pool_info()

    assert info.slug == "ocean"
    assert len(history.points) == 2
    assert len(blocks) == 2
    assert len(aioclient_mock.mock_calls) == 4
    assert {str(call[1]) for call in aioclient_mock.mock_calls} == {
        f"{BASE_URL}/api/v1/mining/pools/3d",
        f"{BASE_URL}/api/v1/mining/pool/ocean",
        f"{BASE_URL}/api/v1/mining/pool/ocean/hashrate",
        f"{BASE_URL}/api/v1/mining/pool/ocean/blocks",
    }
    await mempool.async_close()


async def test_ocean_parser_error_is_pool_protocol_error(hass, aioclient_mock) -> None:
    aioclient_mock.get(f"{BASE_URL}/api/v1/mining/pools/3d", json={"pools": "invalid"})
    aioclient_mock.get(f"{BASE_URL}/api/v1/mining/pool/ocean", json={})
    provider = OceanPoolProvider(
        MempoolProvider(async_get_clientsession(hass), BASE_URL)
    )

    with pytest.raises(MiningPoolProtocolError):
        await provider.async_get_pool_info()
    await provider._mempool.async_close()


@pytest.mark.parametrize(
    "endpoint",
    [
        "https://untrusted.invalid/",
        "//untrusted.invalid/path",
        "/api?secret=value",
        "/api/../private",
        "/api\\private",
    ],
)
async def test_shared_get_rejects_non_relative_or_unsafe_paths(
    hass, endpoint: str
) -> None:
    provider = MempoolProvider(async_get_clientsession(hass), BASE_URL)

    with pytest.raises(ValueError, match="relative API path"):
        await provider.async_get_json(endpoint)

    await provider.async_close()

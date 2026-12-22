"""Bounded, validated miner discovery tests."""

import json
from pathlib import Path

import pytest

from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
    parse_identity,
    parse_snapshot,
)
from custom_components.bitcoin_home_mining_manager.discovery import (
    async_discover_miners,
    async_suggest_local_network,
    normalize_discovery_network,
)
from custom_components.bitcoin_home_mining_manager.models import MinerProtocolError

PAYLOAD = json.loads(
    (
        Path(__file__).parent / "fixtures" / "axeos" / "system_info_valid.json"
    ).read_text()
)


async def test_discovery_returns_only_validated_miners(monkeypatch) -> None:
    class Adapter:
        def __init__(self, _session, host, request_timeout) -> None:
            self.host = host

        async def async_get_snapshot(self):
            if self.host != "10.20.30.1":
                raise MinerProtocolError("invalid")
            return parse_snapshot(PAYLOAD, parse_identity(PAYLOAD, self.host))

    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.discovery.AxeOSAdapter",
        Adapter,
    )
    results = await async_discover_miners(object(), "10.20.30.0/30")  # type: ignore[arg-type]

    assert [result.host for result in results] == ["10.20.30.1"]
    assert results[0].snapshot.identity == parse_identity(PAYLOAD, "10.20.30.1")


async def test_discovery_suggests_network_of_local_route(monkeypatch) -> None:
    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.discovery._local_route_address",
        lambda: "10.42.7.19",
    )

    assert await async_suggest_local_network() == "10.42.7.0/24"


async def test_discovery_uses_safe_fallback_for_loopback_route(monkeypatch) -> None:
    monkeypatch.setattr(
        "custom_components.bitcoin_home_mining_manager.discovery._local_route_address",
        lambda: "127.0.0.1",
    )

    assert await async_suggest_local_network() == "192.168.1.0/24"


@pytest.mark.parametrize("network", ["8.8.8.8/32", "10.0.0.0/8", "invalid"])
def test_discovery_rejects_public_invalid_or_unbounded_networks(network: str) -> None:
    with pytest.raises(ValueError):
        normalize_discovery_network(network)

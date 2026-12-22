"""Bounded local-network discovery for supported read-only miner APIs."""

from __future__ import annotations

import asyncio
import ipaddress
import socket
from contextlib import suppress
from dataclasses import dataclass

from aiohttp import ClientSession

from .adapters.axeos import AxeOSAdapter
from .models import MinerSnapshot
from .models.errors import MinerError

DEFAULT_DISCOVERY_TIMEOUT = 1.5
DEFAULT_DISCOVERY_CONCURRENCY = 24
MAX_DISCOVERY_HOSTS = 254


@dataclass(frozen=True, slots=True)
class MinerDiscoveryResult:
    """One miner response validated by its firmware adapter."""

    host: str
    snapshot: MinerSnapshot


def normalize_discovery_network(value: str) -> ipaddress.IPv4Network:
    """Accept only bounded private IPv4 networks."""
    try:
        network = ipaddress.ip_network(value.strip(), strict=False)
    except ValueError as err:
        raise ValueError("invalid network") from err
    if not isinstance(network, ipaddress.IPv4Network) or not network.is_private:
        raise ValueError("discovery network must be private IPv4")
    host_count = max(network.num_addresses - 2, 0)
    if network.prefixlen == 32:
        host_count = 1
    if not host_count:
        raise ValueError("discovery network has no hosts")
    if host_count > MAX_DISCOVERY_HOSTS:
        raise ValueError("discovery network is too large")
    return network


async def async_suggest_local_network() -> str:
    """Derive a bounded /24 from the interface Home Assistant routes locally."""
    loop = asyncio.get_running_loop()
    source_address = await loop.run_in_executor(None, _local_route_address)
    with suppress(ValueError):
        address = ipaddress.ip_address(source_address)
        if (
            isinstance(address, ipaddress.IPv4Address)
            and address.is_private
            and not address.is_loopback
        ):
            return str(ipaddress.ip_network(f"{address}/24", strict=False))
    return "192.168.1.0/24"


def _local_route_address() -> str:
    """Resolve the outbound interface without sending any network traffic."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as route_socket:
            route_socket.connect(("192.0.2.1", 9))
            return str(route_socket.getsockname()[0])
    except OSError:
        return "127.0.0.1"


async def async_discover_miners(
    session: ClientSession,
    network: str,
    *,
    probe_timeout: float = DEFAULT_DISCOVERY_TIMEOUT,
    concurrency: int = DEFAULT_DISCOVERY_CONCURRENCY,
) -> tuple[MinerDiscoveryResult, ...]:
    """Probe a bounded private subnet using the validated read-only API."""
    subnet = normalize_discovery_network(network)
    semaphore = asyncio.Semaphore(concurrency)

    async def probe(host: str) -> MinerDiscoveryResult | None:
        async with semaphore:
            try:
                snapshot = await AxeOSAdapter(
                    session, host, request_timeout=probe_timeout
                ).async_get_snapshot()
            except (MinerError, OSError, TimeoutError):
                return None
            return MinerDiscoveryResult(host, snapshot)

    results = await asyncio.gather(*(probe(str(address)) for address in subnet.hosts()))
    return tuple(
        sorted(
            (result for result in results if result is not None),
            key=lambda result: ipaddress.ip_address(result.host),
        )
    )

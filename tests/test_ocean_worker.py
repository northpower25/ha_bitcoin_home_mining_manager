"""OCEAN worker contract tests with no live network."""

import json
from datetime import UTC, datetime
from pathlib import Path

import pytest
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from custom_components.bitcoin_home_mining_manager.adapters.pools import (
    MiningPoolConnectionError,
    MiningPoolProtocolError,
    MiningPoolRateLimitError,
    MiningPoolTimeoutError,
    MiningPoolUnsupportedError,
    OceanWorkerProvider,
    ocean_worker_parser,
)
from custom_components.bitcoin_home_mining_manager.adapters.pools import (
    ocean_worker as ocean_worker_module,
)
from custom_components.bitcoin_home_mining_manager.models import PoolContractStatus

FIXTURES = Path(__file__).parent / "fixtures" / "ocean"
BASE_URL = "https://ocean-api.invalid"


def fixture(name: str) -> object:
    return json.loads((FIXTURES / name).read_text())


async def test_ocean_worker_provider_fetches_documented_read_only_views(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate/synthetic-account",
        json=fixture("account_hashrate.json"),
    )
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate_full/synthetic-account",
        json=fixture("workers.json"),
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    account = await provider.async_get_account("synthetic-account")
    workers = await provider.async_get_workers("synthetic-account")

    assert provider.capabilities.account is PoolContractStatus.DOCUMENTED
    assert account.unpaid_sats is None
    assert account.paid_sats is None
    assert account.payout_address is None
    assert account.hashrate.value == 125_000_000_000_000
    assert account.hashrate.window_seconds == 60
    assert account.worker_count is None
    assert account.active_worker_count == 1
    assert [worker.worker_id for worker in workers] == [
        "synthetic-account.worker-a",
        "worker-offline",
    ]
    assert workers[0].hashrate_hs.value == 100_000_000_000_000
    assert workers[0].activity.value == "active"
    assert workers[1].activity.value == "inactive"
    assert workers[0].window_seconds == 60
    assert [item.window_seconds for item in account.hashrates] == [
        60,
        300,
        600,
        1800,
        3600,
        43200,
        86400,
    ]
    assert [item.window_seconds for item in workers[0].hashrates] == [
        60,
        300,
        600,
        1800,
        3600,
        43200,
        86400,
    ]


async def test_ocean_worker_provider_encodes_account_as_one_path_segment(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate_full/account%2Fwith%20space",
        json=fixture("workers.json"),
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    await provider.async_get_workers("account/with space")

    assert not provider._closed


@pytest.mark.parametrize("account_id", ["", " ", " leading", "trailing "])
async def test_ocean_worker_provider_rejects_unsafe_account_ids(
    hass, account_id: str
) -> None:
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    with pytest.raises(ValueError, match="account ID"):
        await provider.async_get_workers(account_id)


async def test_ocean_worker_provider_rejects_api_errors(hass, aioclient_mock) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate_full/synthetic-account",
        json={"result": {}, "error": "private upstream detail"},
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    with pytest.raises(MiningPoolProtocolError, match="reported an error") as error:
        await provider.async_get_workers("synthetic-account")
    assert "private upstream detail" not in str(error.value)


async def test_ocean_worker_provider_classifies_rate_limit(
    hass, aioclient_mock
) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate_full/synthetic-account", status=429
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    with pytest.raises(MiningPoolRateLimitError):
        await provider.async_get_workers("synthetic-account")


async def test_ocean_worker_provider_bounds_retry_after(hass, aioclient_mock) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate_full/synthetic-account",
        status=429,
        headers={"Retry-After": "180"},
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    with pytest.raises(MiningPoolRateLimitError) as error:
        await provider.async_get_workers("synthetic-account")

    assert error.value.retry_after == 180


@pytest.mark.parametrize(
    ("status", "error_type"),
    [(403, MiningPoolUnsupportedError), (500, MiningPoolConnectionError)],
)
async def test_ocean_worker_provider_classifies_http_failures(
    hass, aioclient_mock, status: int, error_type: type[Exception]
) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate_full/synthetic-account", status=status
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    with pytest.raises(error_type):
        await provider.async_get_workers("synthetic-account")


async def test_ocean_worker_provider_classifies_timeout(hass, aioclient_mock) -> None:
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate_full/synthetic-account",
        exc=TimeoutError,
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    with pytest.raises(MiningPoolTimeoutError):
        await provider.async_get_workers("synthetic-account")


async def test_ocean_worker_provider_throttles_consecutive_requests(
    hass, monkeypatch
) -> None:
    clock = iter((0.0, 0.0, 0.25, 1.0))
    sleeps: list[float] = []

    async def sleep(delay: float) -> None:
        sleeps.append(delay)

    monkeypatch.setattr(ocean_worker_module, "monotonic", lambda: next(clock))
    monkeypatch.setattr(ocean_worker_module.asyncio, "sleep", sleep)
    provider = OceanWorkerProvider(async_get_clientsession(hass), BASE_URL)

    await provider._async_throttle()
    await provider._async_throttle()

    assert sleeps == [0.75]


async def test_ocean_worker_provider_close_is_bounded_and_does_not_close_session(
    hass,
) -> None:
    session = async_get_clientsession(hass)
    provider = OceanWorkerProvider(session, BASE_URL, rate_limit_seconds=0)

    await provider.async_close()

    assert not session.closed
    with pytest.raises(MiningPoolConnectionError, match="provider is closed"):
        await provider.async_get_workers("synthetic-account")


@pytest.mark.parametrize(
    "base_url",
    [
        "ftp://ocean.invalid",
        "https://user@ocean.invalid",
        "https://ocean.invalid?secret=value",
    ],
)
async def test_ocean_worker_provider_rejects_unsafe_base_urls(
    hass, base_url: str
) -> None:
    with pytest.raises(ValueError, match="OCEAN base URL|credentials"):
        OceanWorkerProvider(
            async_get_clientsession(hass), base_url, rate_limit_seconds=0
        )


async def test_ocean_worker_provider_does_not_request_unconfirmed_balance(
    hass, aioclient_mock
) -> None:
    account = fixture("account_hashrate.json")
    aioclient_mock.get(
        f"{BASE_URL}/v1/user_hashrate/synthetic-account",
        json=account,
    )
    provider = OceanWorkerProvider(
        async_get_clientsession(hass), BASE_URL, rate_limit_seconds=0
    )

    snapshot = await provider.async_get_account("synthetic-account")

    assert snapshot.unpaid_sats is None
    assert len(aioclient_mock.mock_calls) == 1


def test_ocean_parsers_accept_errorless_results_and_empty_workers() -> None:
    account = fixture("account_hashrate.json")
    workers = fixture("workers.json")
    assert isinstance(account, dict)
    assert isinstance(workers, dict)
    account.pop("error")
    workers.pop("error")
    account_result = account["result"]
    worker_result = workers["result"]
    assert isinstance(account_result, dict)
    assert isinstance(worker_result, dict)
    worker_result["snap_ts"] = str(worker_result["snap_ts"])
    worker_result["workers"] = {}

    snapshot = ocean_worker_parser.parse_account_snapshot(
        account, None, "synthetic-account", datetime.now(UTC)
    )
    parsed_workers = ocean_worker_parser.parse_worker_snapshots(
        workers, "synthetic-account"
    )

    assert len(snapshot.hashrates) == 7
    assert parsed_workers == ()


def test_ocean_parser_preserves_null_as_unavailable_not_zero() -> None:
    payload = fixture("account_hashrate.json")
    assert isinstance(payload, dict)
    result = payload["result"]
    assert isinstance(result, dict)
    result["hashrate_300s"] = None

    snapshot = ocean_worker_parser.parse_account_snapshot(
        payload, None, "synthetic-account", datetime.now(UTC)
    )
    measurement = snapshot.hashrate_for(300)

    assert measurement is not None
    assert measurement.value is None
    assert measurement.quality.value == "unavailable"


@pytest.mark.parametrize("snap_ts", ["1", 999_999_999, 2_200_000_001, True])
def test_ocean_parser_rejects_implausible_snapshot_types(
    snap_ts: object,
) -> None:
    payload = fixture("workers.json")
    assert isinstance(payload, dict)
    result = payload["result"]
    assert isinstance(result, dict)
    result["snap_ts"] = snap_ts

    with pytest.raises(MiningPoolProtocolError, match="snap_ts"):
        ocean_worker_parser.parse_worker_snapshots(payload, "synthetic-account")


def test_ocean_parser_rejects_ambiguous_worker_records() -> None:
    payload = fixture("workers.json")
    assert isinstance(payload, dict)
    result = payload["result"]
    assert isinstance(result, dict)
    workers = result["workers"]
    assert isinstance(workers, dict)
    records = next(iter(workers.values()))
    assert isinstance(records, list)
    records.append(records[0].copy())

    with pytest.raises(MiningPoolProtocolError, match="record"):
        ocean_worker_parser.parse_worker_snapshots(payload, "synthetic-account")

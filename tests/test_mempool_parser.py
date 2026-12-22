"""Mempool parser contract tests using synthetic offline fixtures."""

import json
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path

import pytest

from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.base import (
    BitcoinProviderProtocolError,
)
from custom_components.bitcoin_home_mining_manager.adapters.bitcoin.parser import (
    parse_difficulty,
    parse_network,
    parse_prices,
)

FIXTURES = Path(__file__).parent / "fixtures" / "mempool"


def _fixture(name: str) -> object:
    return json.loads((FIXTURES / name).read_text())


def test_prices_keep_selected_currencies_parallel() -> None:
    snapshot = parse_prices(_fixture("prices.json"), ("EUR", "USD"), datetime.now(UTC))

    assert snapshot.price("EUR") == snapshot.prices[0].value
    assert snapshot.price("USD") == snapshot.prices[1].value
    assert snapshot.observed_at.tzinfo is UTC


def test_network_uses_documented_3d_hashrate_contract() -> None:
    snapshot = parse_network(
        _fixture("height.json"),
        _fixture("mining_hashrate_3d.json"),
        datetime.now(UTC),
    )

    assert snapshot.block_height == 850000
    assert snapshot.hashrate > 0
    assert snapshot.difficulty > 0


def test_difficulty_fields_are_normalized() -> None:
    snapshot = parse_difficulty(
        _fixture("difficulty_adjustment.json"), datetime.now(UTC)
    )

    assert snapshot.remaining_blocks == 1150
    assert snapshot.estimated_retarget.tzinfo is UTC
    assert snapshot.estimated_retarget == datetime.fromtimestamp(1700500000, UTC)


def test_difficulty_allows_missing_optional_fields() -> None:
    snapshot = parse_difficulty(
        {"difficultyChange": 1.25, "remainingBlocks": 1150}, datetime.now(UTC)
    )

    assert snapshot.progress is None
    assert snapshot.estimated_retarget is None


def test_network_allows_missing_optional_metrics() -> None:
    snapshot = parse_network(850000, {}, datetime.now(UTC))

    assert snapshot.block_height == 850000
    assert snapshot.hashrate is None
    assert snapshot.difficulty is None


def test_network_parses_synthetic_fee_reward_and_mempool_metrics() -> None:
    snapshot = parse_network(
        850000,
        _fixture("mining_hashrate_3d.json"),
        datetime.now(UTC),
        fees_payload={
            "fastestFee": "1.0",
            "halfHourFee": "0.5",
            "hourFee": "0.2",
            "economyFee": "0.2",
            "minimumFee": "0.1",
        },
        mempool_payload={"count": 90398, "vsize": 39108110},
        reward_payload={
            "totalReward": 45_369_550_000,
            "totalFee": 53_258_016,
            "totalTx": 89499,
        },
        block_payload={"extras": {"pool": {"name": "Foundry USA"}}},
    )

    assert snapshot.fastest_fee == Decimal("1.0")
    assert snapshot.mempool_tx_count == 90398
    assert snapshot.total_miners_reward == Decimal("453.6955")
    assert snapshot.avg_block_fees == Decimal("0.003698473333333333333333333333")
    assert snapshot.avg_tx_fee == Decimal("595.0682800925150001675996380")
    assert snapshot.latest_block_miner == "Foundry USA"


@pytest.mark.parametrize(
    "payload",
    [
        {"USD": True},
        {"USD": "NaN"},
        {"USD": None},
    ],
)
def test_prices_reject_malformed_values(payload: object) -> None:
    with pytest.raises(BitcoinProviderProtocolError):
        parse_prices(payload, ("USD",), datetime.now(UTC))


def test_network_rejects_boolean_height() -> None:
    with pytest.raises(BitcoinProviderProtocolError):
        parse_network(True, _fixture("mining_hashrate_3d.json"), datetime.now(UTC))


def test_network_rejects_fractional_height() -> None:
    with pytest.raises(BitcoinProviderProtocolError):
        parse_network(850000.5, _fixture("mining_hashrate_3d.json"), datetime.now(UTC))

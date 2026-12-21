"""Mempool parser contract tests using synthetic offline fixtures."""

import json
from datetime import UTC, datetime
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

"""OCEAN parser tests using explicitly synthetic offline fixtures."""

import json
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path

import pytest

from custom_components.bitcoin_home_mining_manager.adapters.pools.base import (
    MiningPoolProtocolError,
)
from custom_components.bitcoin_home_mining_manager.adapters.pools.parser import (
    parse_pool_history,
    parse_pool_info,
    parse_recent_blocks,
)

FIXTURES = Path(__file__).parent / "fixtures" / "ocean"
NOW = datetime(2025, 1, 27, tzinfo=UTC)


def fixture(name: str) -> object:
    return json.loads((FIXTURES / name).read_text())


def test_pool_info_normalizes_undocumented_optional_fields_conservatively() -> None:
    snapshot = parse_pool_info(fixture("pools_3d.json"), NOW, fixture("pool.json"))

    assert snapshot.pool_id == "42"
    assert snapshot.name == "OCEAN"
    assert snapshot.hashrate.unit == "H/s"
    assert snapshot.hashrate.value == 30_000_000_000_000_000_000
    assert snapshot.network_share.value == Decimal("1.4")
    assert snapshot.block_count_24h == 2
    assert snapshot.block_count_7d == 14
    assert snapshot.block_count_3d == 6


def test_pool_info_preserves_missing_as_unavailable() -> None:
    snapshot = parse_pool_info(
        {"pools": [{"name": "OCEAN", "slug": "ocean"}], "blockCount": 0},
        NOW,
    )

    assert snapshot.hashrate.value is None
    assert snapshot.network_share.value is None
    assert snapshot.block_count_3d is None


def test_pool_info_rejects_absent_ocean() -> None:
    with pytest.raises(MiningPoolProtocolError, match="absent"):
        parse_pool_info({"pools": [], "blockCount": 0}, NOW)


def test_pool_history_is_chronological_weekly_h_per_second() -> None:
    payload = list(reversed(fixture("hashrate.json")))
    history = parse_pool_history(payload, NOW)

    assert len(history.points) == 2
    assert history.points[0].observed_at < history.points[-1].observed_at
    assert all(
        point.hashrate.window_seconds == 7 * 24 * 60 * 60 for point in history.points
    )
    assert all(point.hashrate.unit == "H/s" for point in history.points)
    assert history.points[-1].network_share.value == 5


def test_recent_blocks_are_sorted_and_reward_is_satoshis() -> None:
    blocks = parse_recent_blocks(fixture("blocks.json"))

    assert [block.height for block in blocks] == [900002, 900001]
    assert blocks[0].reward_sats == 625_100_000
    assert all(block.mined_at.tzinfo is UTC for block in blocks)


@pytest.mark.parametrize("value", ["NaN", "Infinity", "-1"])
def test_pool_history_rejects_invalid_hashrate(value: str) -> None:
    with pytest.raises(MiningPoolProtocolError):
        parse_pool_history([{"timestamp": 1, "avgHashrate": value}], NOW)


def test_pool_history_rejects_negative_unix_timestamp() -> None:
    with pytest.raises(MiningPoolProtocolError):
        parse_pool_history([{"timestamp": -1, "avgHashrate": 1}], NOW)


@pytest.mark.parametrize(
    "payload, parser",
    [
        ({"pools": "invalid"}, parse_pool_info),
        ({"timestamp": 1}, parse_pool_history),
        ({}, parse_recent_blocks),
    ],
)
def test_malformed_top_level_values_are_protocol_errors(payload, parser) -> None:
    args = (payload, NOW) if parser is not parse_recent_blocks else (payload,)
    with pytest.raises(MiningPoolProtocolError):
        parser(*args)

"""Normalized Bitcoin network and difficulty models."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal


@dataclass(frozen=True, slots=True)
class BitcoinNetworkSnapshot:
    """Current network height, hashrate, and difficulty."""

    block_height: int
    hashrate: Decimal | None
    difficulty: Decimal | None
    observed_at: datetime
    fastest_fee: Decimal | None = None
    half_hour_fee: Decimal | None = None
    hour_fee: Decimal | None = None
    economy_fee: Decimal | None = None
    minimum_fee: Decimal | None = None
    mempool_size: int | None = None
    mempool_tx_count: int | None = None
    total_miners_reward: Decimal | None = None
    avg_block_fees: Decimal | None = None
    avg_tx_fee: Decimal | None = None
    latest_block_miner: str | None = None


@dataclass(frozen=True, slots=True)
class BitcoinDifficultySnapshot:
    """Difficulty adjustment estimate returned by Mempool."""

    difficulty_adjustment: Decimal
    remaining_blocks: int
    progress: Decimal | None
    estimated_retarget: datetime | None
    observed_at: datetime

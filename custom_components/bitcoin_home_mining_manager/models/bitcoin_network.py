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


@dataclass(frozen=True, slots=True)
class BitcoinDifficultySnapshot:
    """Difficulty adjustment estimate returned by Mempool."""

    difficulty_adjustment: Decimal
    remaining_blocks: int
    progress: Decimal | None
    estimated_retarget: datetime | None
    observed_at: datetime

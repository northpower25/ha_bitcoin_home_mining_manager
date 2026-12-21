"""Immutable mining-pool data contracts."""

from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum

from .measurement import DataQuality, Measurement, as_utc


class PoolContractStatus(StrEnum):
    """Evidence state for a pool-facing contract."""

    DOCUMENTED = "documented"
    CONTRACT_UNVERIFIED = "CONTRACT_UNVERIFIED"
    UNSUPPORTED = "UNSUPPORTED"


@dataclass(frozen=True, slots=True)
class PoolCapabilitySet:
    """Capabilities exposed by a mining-pool provider."""

    pool_info: PoolContractStatus = PoolContractStatus.DOCUMENTED
    hashrate_history: PoolContractStatus = PoolContractStatus.DOCUMENTED
    recent_blocks: PoolContractStatus = PoolContractStatus.DOCUMENTED
    account: PoolContractStatus = PoolContractStatus.CONTRACT_UNVERIFIED
    workers: PoolContractStatus = PoolContractStatus.CONTRACT_UNVERIFIED

    @property
    def supports_pool_info(self) -> bool:
        """Return whether pool-level information is usable."""
        return self.pool_info is PoolContractStatus.DOCUMENTED

    @property
    def supports_workers(self) -> bool:
        """Return whether worker/account APIs are usable."""
        return self.workers is PoolContractStatus.DOCUMENTED


@dataclass(frozen=True, slots=True)
class PoolHashratePoint:
    """One weekly pool-hashrate observation."""

    hashrate: Measurement
    network_share: Measurement | None
    observed_at: datetime

    def __post_init__(self) -> None:
        """Canonicalize time and validate the measurement units."""
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))
        if self.hashrate.unit != "H/s":
            raise ValueError("hashrate unit must be H/s")
        if self.hashrate.value is not None and self.hashrate.value < 0:
            raise ValueError("hashrate must be non-negative")
        if self.hashrate.observed_at != self.observed_at:
            raise ValueError("hashrate observation time must match point")
        if self.network_share is not None and self.network_share.unit != "%":
            raise ValueError("network share unit must be percent")
        if (
            self.network_share is not None
            and self.network_share.value is not None
            and not 0 <= self.network_share.value <= 100
        ):
            raise ValueError("network share must be between zero and 100")
        if (
            self.network_share is not None
            and self.network_share.observed_at != self.observed_at
        ):
            raise ValueError("share observation time must match point")

    @property
    def timestamp(self) -> datetime:
        """Compatibility alias for the point time."""
        return self.observed_at


@dataclass(frozen=True, slots=True)
class PoolHistory:
    """Ordered weekly history returned for a pool."""

    pool_id: str
    points: tuple[PoolHashratePoint, ...]
    observed_at: datetime
    window_seconds: int = 7 * 24 * 60 * 60

    def __post_init__(self) -> None:
        """Validate identity and chronological ordering."""
        if not self.pool_id.strip():
            raise ValueError("pool_id must not be empty")
        if self.window_seconds <= 0:
            raise ValueError("window_seconds must be positive")
        if any(
            current.observed_at > following.observed_at
            for current, following in zip(self.points, self.points[1:], strict=False)
        ):
            raise ValueError("history points must be chronological")
        if any(
            point.hashrate.window_seconds != self.window_seconds
            for point in self.points
        ):
            raise ValueError("history point windows must match history")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    @property
    def latest(self) -> PoolHashratePoint | None:
        """Return the latest available point."""
        return self.points[-1] if self.points else None


@dataclass(frozen=True, slots=True)
class PoolBlock:
    """One public block attributed to a mining pool."""

    height: int
    block_hash: str | None
    mined_at: datetime
    reward_sats: int | None

    def __post_init__(self) -> None:
        """Validate public block fields."""
        if self.height < 0:
            raise ValueError("height must be non-negative")
        if self.block_hash is not None and not self.block_hash.strip():
            raise ValueError("block_hash must not be empty")
        if self.reward_sats is not None and self.reward_sats < 0:
            raise ValueError("reward_sats must be non-negative")
        object.__setattr__(self, "mined_at", as_utc(self.mined_at))

    @property
    def timestamp(self) -> datetime:
        """Compatibility alias for the mined time."""
        return self.mined_at


@dataclass(frozen=True, slots=True)
class PoolSnapshot:
    """Normalized pool-level state from one observation."""

    pool_id: str
    name: str
    slug: str
    hashrate: Measurement
    network_share: Measurement
    observed_at: datetime
    block_count_24h: int | None = None
    block_count_7d: int | None = None
    block_count_3d: int | None = None
    total_reward_sats: int | None = None

    def __post_init__(self) -> None:
        """Validate identity, counters, units, and observation time."""
        if any(not value.strip() for value in (self.pool_id, self.name, self.slug)):
            raise ValueError("pool identity fields must not be empty")
        if self.hashrate.unit != "H/s":
            raise ValueError("hashrate unit must be H/s")
        if self.hashrate.value is not None and self.hashrate.value < 0:
            raise ValueError("hashrate must be non-negative")
        if self.network_share.unit != "%":
            raise ValueError("network share unit must be percent")
        if (
            self.network_share.value is not None
            and not 0 <= self.network_share.value <= 100
        ):
            raise ValueError("network share must be between zero and 100")
        if (
            self.hashrate.observed_at != self.observed_at
            or self.network_share.observed_at != self.observed_at
        ):
            raise ValueError("pool measurements must match the snapshot time")
        for name in (
            "block_count_24h",
            "block_count_7d",
            "block_count_3d",
            "total_reward_sats",
        ):
            value = getattr(self, name)
            if value is not None and value < 0:
                raise ValueError(f"{name} must be non-negative")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    @property
    def blocks_24h(self) -> int | None:
        """Compatibility name for the 24-hour block count."""
        return self.block_count_24h

    @property
    def blocks_7d(self) -> int | None:
        """Compatibility name for the seven-day block count."""
        return self.block_count_7d

    @property
    def quality(self) -> DataQuality:
        """Return the weakest pool metric quality."""
        qualities = {self.hashrate.quality, self.network_share.quality}
        for quality in (
            DataQuality.INVALID,
            DataQuality.UNAVAILABLE,
            DataQuality.STALE,
            DataQuality.ESTIMATED,
        ):
            if quality in qualities:
                return quality
        return DataQuality.VALID

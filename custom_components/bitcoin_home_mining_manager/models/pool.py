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

    @property
    def hashrate_hs(self) -> Measurement:
        """Compatibility name for normalized hashrate."""
        return self.hashrate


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
    block_hash: str | None = None
    mined_at: datetime | None = None
    timestamp: datetime | None = None
    pool_id: str = "ocean"
    block_subsidy_sats: int | None = None
    transaction_fees_sats: int | None = None
    total_reward_sats: int | None = None

    def __post_init__(self) -> None:
        """Validate public block fields."""
        if self.height < 0:
            raise ValueError("height must be non-negative")
        if self.block_hash is not None and not self.block_hash.strip():
            raise ValueError("block_hash must not be empty")
        if not self.pool_id.strip():
            raise ValueError("pool_id must not be empty")
        mined_at = self.mined_at or self.timestamp
        if mined_at is None:
            raise ValueError("mined_at is required")
        for name in (
            "block_subsidy_sats",
            "transaction_fees_sats",
            "total_reward_sats",
        ):
            value = getattr(self, name)
            if value is not None and value < 0:
                raise ValueError(f"{name} must be non-negative")
        canonical = as_utc(mined_at)
        object.__setattr__(self, "mined_at", canonical)
        object.__setattr__(self, "timestamp", canonical)

    @property
    def reward_sats(self) -> int | None:
        """Compatibility alias for the total reward."""
        return self.total_reward_sats


@dataclass(frozen=True, slots=True)
class PoolSnapshot:
    """Normalized pool-level state from one observation."""

    pool_id: str
    provider_id: str
    name: str
    hashrate_hs: Measurement | None
    network_share_percent: Measurement | None
    blocks_24h: int | None
    blocks_7d: int | None
    observed_at: datetime
    slug: str = "ocean"
    block_count_3d: int | None = None
    total_reward_sats: int | None = None

    def __post_init__(self) -> None:
        """Validate identity, counters, units, and observation time."""
        if any(
            not value.strip()
            for value in (self.pool_id, self.provider_id, self.name, self.slug)
        ):
            raise ValueError("pool identity fields must not be empty")
        if self.hashrate_hs is not None and self.hashrate_hs.unit != "H/s":
            raise ValueError("hashrate unit must be H/s")
        if (
            self.hashrate_hs is not None
            and self.hashrate_hs.value is not None
            and self.hashrate_hs.value < 0
        ):
            raise ValueError("hashrate must be non-negative")
        if (
            self.network_share_percent is not None
            and self.network_share_percent.unit != "%"
        ):
            raise ValueError("network share unit must be percent")
        if (
            self.network_share_percent is not None
            and self.network_share_percent.value is not None
            and not 0 <= self.network_share_percent.value <= 100
        ):
            raise ValueError("network share must be between zero and 100")
        if (
            self.hashrate_hs is not None
            and self.hashrate_hs.observed_at != self.observed_at
        ):
            raise ValueError("pool hashrate measurement must match the snapshot time")
        if (
            self.network_share_percent is not None
            and self.network_share_percent.observed_at != self.observed_at
        ):
            raise ValueError("pool share measurement must match the snapshot time")
        for name in (
            "blocks_24h",
            "blocks_7d",
            "block_count_3d",
            "total_reward_sats",
        ):
            value = getattr(self, name)
            if value is not None and value < 0:
                raise ValueError(f"{name} must be non-negative")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    @property
    def hashrate(self) -> Measurement | None:
        """Compatibility name for the normalized hashrate."""
        return self.hashrate_hs

    @property
    def network_share(self) -> Measurement | None:
        """Compatibility name for the network share."""
        return self.network_share_percent

    @property
    def block_count_24h(self) -> int | None:
        """Compatibility name for the 24-hour block count."""
        return self.blocks_24h

    @property
    def block_count_7d(self) -> int | None:
        """Compatibility name for the seven-day block count."""
        return self.blocks_7d

    @property
    def quality(self) -> DataQuality:
        """Return the weakest pool metric quality."""
        qualities = {
            measurement.quality
            for measurement in (self.hashrate_hs, self.network_share_percent)
            if measurement is not None
        }
        if not qualities:
            return DataQuality.UNAVAILABLE
        for quality in (
            DataQuality.INVALID,
            DataQuality.UNAVAILABLE,
            DataQuality.STALE,
            DataQuality.ESTIMATED,
        ):
            if quality in qualities:
                return quality
        return DataQuality.VALID

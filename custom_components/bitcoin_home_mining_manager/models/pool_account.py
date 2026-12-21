"""Mining-pool account models."""

from dataclasses import dataclass
from datetime import datetime

from .measurement import Measurement, as_utc


@dataclass(frozen=True, slots=True)
class PoolAccount:
    """Stable opaque pool-account identity."""

    pool_id: str
    account_id: str

    def __post_init__(self) -> None:
        """Reject empty identity components."""
        if not self.pool_id.strip() or not self.account_id.strip():
            raise ValueError("pool and account IDs must not be empty")


@dataclass(frozen=True, slots=True)
class PoolAccountSnapshot:
    """Optional normalized account telemetry."""

    account_id: str
    pool_id: str
    payout_address: str | None
    unpaid_sats: int | None
    paid_sats: int | None
    worker_count: int | None
    observed_at: datetime
    hashrate: Measurement | None = None
    active_worker_count: int | None = None
    account: PoolAccount | None = None

    def __post_init__(self) -> None:
        """Validate optional counters and canonicalize time."""
        if not self.account_id.strip() or not self.pool_id.strip():
            raise ValueError("account and pool IDs must not be empty")
        for name in (
            "worker_count",
            "active_worker_count",
            "unpaid_sats",
            "paid_sats",
        ):
            value = getattr(self, name)
            if value is not None and value < 0:
                raise ValueError(f"{name} must be non-negative")
        if (
            self.active_worker_count is not None
            and self.worker_count is not None
            and self.active_worker_count > self.worker_count
        ):
            raise ValueError("active workers cannot exceed all workers")
        if self.hashrate is not None and (
            self.hashrate.unit != "H/s"
            or self.hashrate.observed_at != self.observed_at
            or (self.hashrate.value is not None and self.hashrate.value < 0)
        ):
            raise ValueError("hashrate must be valid H/s at snapshot time")
        account = self.account or PoolAccount(self.pool_id, self.account_id)
        if account.pool_id != self.pool_id or account.account_id != self.account_id:
            raise ValueError("account identity must match snapshot identity")
        object.__setattr__(self, "account", account)
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

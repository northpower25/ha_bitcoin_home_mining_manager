"""Mining-pool worker models."""

from dataclasses import dataclass
from datetime import datetime

from .measurement import Measurement, as_utc
from .pool_account import PoolAccount


@dataclass(frozen=True, slots=True)
class PoolWorker:
    """Stable opaque worker identity inside one pool account."""

    account: PoolAccount
    worker_id: str
    display_name: str | None = None

    def __post_init__(self) -> None:
        """Reject empty worker identity."""
        if not self.worker_id.strip():
            raise ValueError("worker_id must not be empty")

    @property
    def pool_id(self) -> str:
        """Expose the associated pool identifier."""
        return self.account.pool_id

    @property
    def account_id(self) -> str:
        """Expose the associated account identifier."""
        return self.account.account_id


@dataclass(frozen=True, slots=True)
class PoolWorkerSnapshot:
    """Optional normalized worker telemetry."""

    worker: PoolWorker
    observed_at: datetime
    hashrate: Measurement | None = None
    accepted_shares: int | None = None
    rejected_shares: int | None = None

    def __post_init__(self) -> None:
        """Validate counters and canonicalize time."""
        for name in ("accepted_shares", "rejected_shares"):
            value = getattr(self, name)
            if value is not None and value < 0:
                raise ValueError(f"{name} must be non-negative")
        if self.hashrate is not None and (
            self.hashrate.unit != "H/s"
            or self.hashrate.observed_at != self.observed_at
            or (self.hashrate.value is not None and self.hashrate.value < 0)
        ):
            raise ValueError("hashrate must be valid H/s at snapshot time")
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    @property
    def worker_id(self) -> str:
        """Expose the stable worker identifier."""
        return self.worker.worker_id

    @property
    def account_id(self) -> str:
        """Expose the associated account identifier."""
        return self.worker.account_id

    @property
    def pool_id(self) -> str:
        """Expose the associated pool identifier."""
        return self.worker.pool_id

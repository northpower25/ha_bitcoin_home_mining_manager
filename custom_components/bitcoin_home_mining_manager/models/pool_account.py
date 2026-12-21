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
    hashrates: tuple[Measurement, ...] = ()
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
        measurements = self.hashrates or (
            () if self.hashrate is None else (self.hashrate,)
        )
        windows: set[int] = set()
        for measurement in measurements:
            if (
                measurement.unit != "H/s"
                or measurement.observed_at != self.observed_at
                or (measurement.value is not None and measurement.value < 0)
                or measurement.window_seconds is None
                or measurement.window_seconds in windows
            ):
                raise ValueError("hashrates must be unique valid H/s windows")
            windows.add(measurement.window_seconds)
        if self.hashrate is None and self.hashrates:
            primary = next(
                (item for item in self.hashrates if item.window_seconds == 60), None
            )
            object.__setattr__(self, "hashrate", primary)
        account = self.account or PoolAccount(self.pool_id, self.account_id)
        if account.pool_id != self.pool_id or account.account_id != self.account_id:
            raise ValueError("account identity must match snapshot identity")
        object.__setattr__(self, "account", account)
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    def hashrate_for(self, window_seconds: int) -> Measurement | None:
        """Return one exact hashrate window without conflating unavailable data."""
        return next(
            (
                measurement
                for measurement in self.hashrates
                if measurement.window_seconds == window_seconds
            ),
            (
                self.hashrate
                if self.hashrate and self.hashrate.window_seconds == window_seconds
                else None
            ),
        )

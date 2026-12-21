"""Mining-pool worker models."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from .measurement import DataQuality, Measurement, as_utc
from .pool_account import PoolAccount


class WorkerActivityStatus(StrEnum):
    """Observed worker-share activity."""

    ACTIVE = "active"
    INACTIVE = "inactive"
    UNKNOWN = "unknown"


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


@dataclass(frozen=True, slots=True, init=False)
class PoolWorkerSnapshot:
    """Optional normalized worker telemetry."""

    pool_id: str
    account_id: str
    worker_id: str
    hashrate_hs: Measurement | None
    last_share_at: datetime | None
    accepted_shares: int | None
    rejected_shares: int | None
    best_share: Decimal | None
    observed_at: datetime
    quality: DataQuality
    window_seconds: int | None
    hashrates: tuple[Measurement, ...]
    activity: WorkerActivityStatus
    pool_specific: tuple[tuple[str, str], ...]
    worker: PoolWorker

    def __init__(
        self,
        pool_id: str | PoolWorker,
        account_id: str | datetime | None = None,
        worker_id: str | None = None,
        hashrate_hs: Measurement | None = None,
        last_share_at: datetime | None = None,
        accepted_shares: int | None = None,
        rejected_shares: int | None = None,
        best_share: Decimal | None = None,
        observed_at: datetime | None = None,
        quality: DataQuality = DataQuality.UNAVAILABLE,
        window_seconds: int | None = None,
        activity: WorkerActivityStatus = WorkerActivityStatus.UNKNOWN,
        pool_specific: tuple[tuple[str, str], ...] = (),
        *,
        hashrate: Measurement | None = None,
        hashrates: tuple[Measurement, ...] = (),
        worker: PoolWorker | None = None,
    ) -> None:
        """Support the public flat contract and the original identity helper."""
        if isinstance(pool_id, PoolWorker):
            worker = pool_id
            if isinstance(account_id, datetime):
                observed_at = account_id
            elif account_id is not None:
                raise ValueError("account_id is determined by worker")
            pool_id = worker.pool_id
            account_id = worker.account_id
            worker_id = worker.worker_id
        if not isinstance(pool_id, str) or not isinstance(account_id, str):
            raise ValueError("pool_id and account_id must be strings")
        if worker_id is None or observed_at is None:
            raise ValueError("worker_id and observed_at are required")
        if hashrate_hs is not None and hashrate is not None:
            raise ValueError("provide one hashrate field")
        if worker is None:
            worker = PoolWorker(PoolAccount(pool_id, account_id), worker_id)
        if (
            worker.pool_id != pool_id
            or worker.account_id != account_id
            or worker.worker_id != worker_id
        ):
            raise ValueError("worker identity must match snapshot identity")
        normalized_hashrate = hashrate_hs if hashrate_hs is not None else hashrate
        if normalized_hashrate is None and hashrates:
            normalized_hashrate = next(
                (item for item in hashrates if item.window_seconds == 60), None
            )
        for name, value in (
            ("accepted_shares", accepted_shares),
            ("rejected_shares", rejected_shares),
        ):
            if value is not None and value < 0:
                raise ValueError(f"{name} must be non-negative")
        if best_share is not None and (not best_share.is_finite() or best_share < 0):
            raise ValueError("best_share must be a finite non-negative value")
        if window_seconds is not None and window_seconds <= 0:
            raise ValueError("window_seconds must be positive")
        measurements = hashrates or (
            () if normalized_hashrate is None else (normalized_hashrate,)
        )
        windows: set[int] = set()
        for measurement in measurements:
            if (
                measurement.unit != "H/s"
                or measurement.observed_at != observed_at
                or (measurement.value is not None and measurement.value < 0)
                or measurement.window_seconds is None
                or measurement.window_seconds in windows
            ):
                raise ValueError("hashrates must be unique valid H/s windows")
            windows.add(measurement.window_seconds)
        object.__setattr__(self, "pool_id", pool_id)
        object.__setattr__(self, "account_id", account_id)
        object.__setattr__(self, "worker_id", worker_id)
        object.__setattr__(self, "hashrate_hs", normalized_hashrate)
        object.__setattr__(
            self,
            "last_share_at",
            as_utc(last_share_at) if last_share_at is not None else None,
        )
        object.__setattr__(self, "accepted_shares", accepted_shares)
        object.__setattr__(self, "rejected_shares", rejected_shares)
        object.__setattr__(self, "best_share", best_share)
        object.__setattr__(self, "observed_at", as_utc(observed_at))
        object.__setattr__(self, "quality", DataQuality(quality))
        object.__setattr__(self, "window_seconds", window_seconds)
        object.__setattr__(self, "hashrates", hashrates)
        object.__setattr__(self, "activity", WorkerActivityStatus(activity))
        object.__setattr__(self, "pool_specific", pool_specific)
        object.__setattr__(self, "worker", worker)

    @property
    def hashrate(self) -> Measurement | None:
        """Compatibility name for the normalized worker hashrate."""
        return self.hashrate_hs

    @property
    def data_quality(self) -> DataQuality:
        """Compatibility name for worker data quality."""
        return self.quality

    def hashrate_for(self, window_seconds: int) -> Measurement | None:
        """Return one exact hashrate window."""
        return next(
            (
                measurement
                for measurement in self.hashrates
                if measurement.window_seconds == window_seconds
            ),
            self.hashrate_hs
            if self.hashrate_hs and self.hashrate_hs.window_seconds == window_seconds
            else None,
        )

"""Immutable conservative pool/worker correlation results."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from .measurement import as_utc
from .worker_mapping import WorkerMapping


class PoolCorrelationClassification(StrEnum):
    """Conservative comparison outcomes."""

    MATCHED = "healthy"
    HEALTHY = "healthy"
    DIVERGENT = "possible_share_delivery_issue"
    POSSIBLE_SHARE_DELIVERY_ISSUE = "possible_share_delivery_issue"
    AMBIGUOUS = "ambiguous"
    UNMAPPED = "unmapped"
    INSUFFICIENT_DATA = "insufficient_data"
    STALE = "pool_data_stale"
    POOL_DATA_STALE = "pool_data_stale"
    INCOMPATIBLE_WINDOW = "incompatible_window"
    WARMING_UP = "warming_up"
    POOL_CONNECTION_LOST = "pool_connection_lost"
    WORKER_MAPPING_AMBIGUOUS = "worker_mapping_ambiguous"


@dataclass(frozen=True, slots=True)
class PoolCorrelation:
    """Comparison result that never authorizes control."""

    classification: PoolCorrelationClassification
    observed_at: datetime
    mapping: WorkerMapping | None = None
    local_hashrate: Decimal | None = None
    pool_hashrate: Decimal | None = None
    relative_difference: Decimal | None = None
    reason: str | None = None
    share_activity: str | None = None
    connection_state: str | None = None

    def __post_init__(self) -> None:
        """Canonicalize the comparison time."""
        object.__setattr__(self, "observed_at", as_utc(self.observed_at))

    @property
    def is_alarm(self) -> bool:
        """Return true only for corroborated divergence."""
        return self.classification is PoolCorrelationClassification.DIVERGENT

    def to_dict(self) -> dict[str, object]:
        """Serialize a correlation without credentials or raw payloads."""
        return {
            "classification": self.classification.value,
            "observed_at": self.observed_at.isoformat(),
            "mapping": self.mapping.to_dict() if self.mapping else None,
            "local_hashrate": (
                str(self.local_hashrate) if self.local_hashrate is not None else None
            ),
            "pool_hashrate": (
                str(self.pool_hashrate) if self.pool_hashrate is not None else None
            ),
            "relative_difference": (
                str(self.relative_difference)
                if self.relative_difference is not None
                else None
            ),
            "reason": self.reason,
            "share_activity": self.share_activity,
            "connection_state": self.connection_state,
        }

    @property
    def diagnosis(self) -> PoolCorrelationClassification:
        """Compatibility name for the diagnostic classification."""
        return self.classification


PoolCorrelationStatus = PoolCorrelationClassification

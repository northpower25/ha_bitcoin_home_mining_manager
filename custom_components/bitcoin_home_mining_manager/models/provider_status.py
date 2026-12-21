"""Immutable provider operation metadata."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True, slots=True)
class ProviderStatus:
    """Describe the source and observation time of provider data."""

    source: str
    observed_at: datetime

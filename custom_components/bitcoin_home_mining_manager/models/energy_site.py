"""Logical energy site model."""

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class EnergySite:
    """A logical energy location with no network or geographic assumptions."""

    site_id: str
    name: str
    default_tariff_id: str | None = None
    currency: str = ""
    enabled: bool = True
    description: str | None = None
    miner_ids: tuple[str, ...] = ()
    meter_entity_ids: tuple[str, ...] = ()
    energy_source_ids: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        """Validate site identity and freeze ordered references."""
        if not self.site_id.strip() or not self.name.strip():
            raise ValueError("site_id and name must not be empty")
        if not self.currency.strip():
            raise ValueError("currency must not be empty")
        object.__setattr__(self, "miner_ids", tuple(self.miner_ids))
        object.__setattr__(self, "meter_entity_ids", tuple(self.meter_entity_ids))
        object.__setattr__(self, "energy_source_ids", tuple(self.energy_source_ids))

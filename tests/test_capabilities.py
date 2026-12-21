"""Capability system tests."""

import pytest

from custom_components.bitcoin_home_mining_manager.models import (
    Capability,
    CapabilityId,
    CapabilitySet,
    SupportStatus,
)


def test_absent_capability_is_unknown() -> None:
    capabilities = CapabilitySet.from_capabilities()
    assert capabilities.get(CapabilityId.RESTART).status is SupportStatus.UNKNOWN
    assert not capabilities.supports(CapabilityId.RESTART)


def test_supported_requires_evidence() -> None:
    with pytest.raises(ValueError, match="evidence"):
        Capability(
            CapabilityId.READ_TELEMETRY,
            SupportStatus.SUPPORTED,
            "",
        )


def test_duplicates_are_rejected() -> None:
    capability = Capability(
        CapabilityId.READ_TELEMETRY,
        SupportStatus.SUPPORTED,
        "contract",
    )
    with pytest.raises(ValueError, match="unique"):
        CapabilitySet.from_capabilities(capability, capability)

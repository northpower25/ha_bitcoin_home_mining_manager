"""Multi-miner registration tests."""

import pytest

from custom_components.bitcoin_home_mining_manager.device_manager import DeviceManager
from custom_components.bitcoin_home_mining_manager.models import (
    MinerIdentity,
    MinerIdentityConflictError,
)


def identity(suffix: str) -> MinerIdentity:
    return MinerIdentity(
        miner_id=f"miner-{suffix}",
        manufacturer="Test",
        model="Model",
        hardware_revision=None,
        firmware_family="axeos",
        firmware_version="1",
        stable_hardware_id=f"hardware-{suffix}",
        identity_source="test-serial",
    )


def test_multiple_miners_and_duplicate_hosts_are_independent() -> None:
    manager = DeviceManager()
    manager.register("entry-1", "shared-name.local", identity("1"))
    manager.register("entry-2", "shared-name.local", identity("2"))
    assert len(manager.registrations()) == 2
    manager.unregister("entry-1")
    assert manager.find_miner_id("miner-1") is None
    assert manager.find_miner_id("miner-2") is not None


def test_duplicate_identity_is_rejected() -> None:
    manager = DeviceManager()
    manager.register("entry-1", "10.0.0.1", identity("1"))
    with pytest.raises(MinerIdentityConflictError):
        manager.register("entry-2", "10.0.0.2", identity("1"))


def test_host_change_preserves_stable_hardware_identity() -> None:
    manager = DeviceManager()
    first = manager.register("entry-1", "old-host", identity("1"))
    updated = manager.register("entry-1", "new-host", identity("1"))
    assert updated.identity.miner_id == first.identity.miner_id
    assert updated.host == "new-host"

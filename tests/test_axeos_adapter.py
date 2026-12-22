"""AxeOS fixture contract tests."""

import json
from decimal import Decimal
from pathlib import Path

import pytest

from custom_components.bitcoin_home_mining_manager.adapters.axeos import (
    parse_identity,
    parse_snapshot,
)
from custom_components.bitcoin_home_mining_manager.models import (
    MinerInvalidDataError,
    MinerUnsupportedFirmwareError,
)

FIXTURES = Path(__file__).parent / "fixtures" / "axeos"


def load_fixture(name: str) -> dict:
    return json.loads((FIXTURES / name).read_text())


def test_valid_response_is_normalized() -> None:
    payload = load_fixture("system_info_valid.json")
    snapshot = parse_snapshot(payload, parse_identity(payload, "miner.local"))
    assert snapshot.hashrate is not None
    assert snapshot.hashrate.value == 1200500000000
    assert snapshot.power is not None
    assert snapshot.power.value == 17.5
    assert snapshot.accepted_shares == 125
    assert snapshot.rejected_shares == 2
    assert snapshot.identity.identity_source == "axeos-serialNumber"


def test_partial_response_keeps_optional_fields_missing() -> None:
    payload = load_fixture("system_info_partial.json")
    snapshot = parse_snapshot(payload, parse_identity(payload, "miner.local"))
    assert snapshot.power is None
    assert snapshot.vr_temperature is None
    assert snapshot.fan_speed is None
    assert snapshot.chip_temperature is not None


def test_non_numeric_measurement_is_rejected() -> None:
    payload = load_fixture("system_info_valid.json")
    payload["power"] = "unknown"
    with pytest.raises(MinerInvalidDataError):
        parse_snapshot(payload, parse_identity(payload, "miner.local"))


def test_unknown_firmware_is_rejected() -> None:
    with pytest.raises(MinerUnsupportedFirmwareError):
        parse_identity(load_fixture("system_info_invalid.json"), "miner.local")


def test_realistic_mac_addr_survives_host_change() -> None:
    payload = load_fixture("system_info_valid.json")
    payload.pop("serialNumber")
    payload.pop("macAddress")
    payload["macAddr"] = "02:00:00:AA:BB:CC"
    first = parse_identity(payload, "10.0.0.10")
    second = parse_identity(payload, "10.0.0.11")
    assert first.miner_id == second.miner_id
    assert first.identity_source == "axeos-macAddr"


def test_pool_configuration_is_normalized_from_synthetic_fields() -> None:
    payload = load_fixture("system_info_valid.json")
    payload.update(
        {
            "stratumUser": "bc1qsynthetic.worker-a",
            "isStratumConnected": True,
            "fallbackStratumURL": "backup.pool.invalid",
            "fallbackStratumPort": 4333,
            "fallbackStratumUser": "account.worker-b",
        }
    )

    snapshot = parse_snapshot(payload, parse_identity(payload, "miner.local"))

    assert len(snapshot.pool_configurations) == 2
    primary, fallback = snapshot.pool_configurations
    assert (primary.host, primary.port, primary.priority) == (
        "private.pool.invalid",
        3333,
        0,
    )
    assert primary.username == "bc1qsynthetic.worker-a"
    assert primary.connected is True
    assert fallback.port == 4333
    assert fallback.username == "account.worker-b"


def test_nerdqaxe_optional_telemetry_is_normalized() -> None:
    payload = load_fixture("system_info_valid.json")
    payload.update(
        {
            "frequency": 700,
            "voltage": 11480,
            "current": 8950,
            "coreVoltage": 1200,
            "coreVoltageActual": 1201,
            "fanspeed": 57,
            "fanrpm": 1732,
            "fanspeed2": 57,
            "fanrpm2": 1920,
            "bestDiff": 276054656,
            "bestSessionDiff": 68240077,
            "foundBlocks": 0,
            "totalFoundBlocks": 0,
            "hashRate_1m": 5517.58,
            "hashRate_10m": 5531.21,
            "hashRate_1h": 5521.12,
            "hashRate_1d": 5513.18,
            "wifiRSSI": -54,
            "isUsingFallbackStratum": False,
            "isStratumConnected": True,
        }
    )

    snapshot = parse_snapshot(payload, parse_identity(payload, "miner.local"))

    assert snapshot.frequency.value == 700
    assert snapshot.voltage.value == Decimal("11.48")
    assert snapshot.current.value == Decimal("8.950")
    assert snapshot.fan_speed_percent.value == 57
    assert snapshot.fan_rpm_2.value == 1920
    assert snapshot.hashrate_1d.value == 5_513_180_000_000
    assert snapshot.best_difficulty == 276054656
    assert snapshot.found_blocks == 0
    assert snapshot.stratum_connected is True
    assert snapshot.using_fallback_pool is False

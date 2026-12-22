"""Read-only adapter for the AxeOS `/api/system/info` contract."""

from __future__ import annotations

import hashlib
from datetime import UTC, datetime
from typing import Any

from aiohttp import ClientError, ClientResponseError, ClientSession, ClientTimeout

from ..const import DEFAULT_REQUEST_TIMEOUT, FIRMWARE_AXEOS
from ..models import (
    Capability,
    CapabilityId,
    CapabilitySet,
    DataQuality,
    Measurement,
    MinerConnectionError,
    MinerConnectionState,
    MinerIdentity,
    MinerInvalidDataError,
    MinerPoolConfiguration,
    MinerProtocolError,
    MinerSnapshot,
    MinerTimeoutError,
    MinerUnsupportedFirmwareError,
    SupportStatus,
)
from ..models.measurement import convert_unit
from .base import MinerAdapter


class AxeOSAdapter(MinerAdapter):
    """Read telemetry from an AxeOS miner without issuing commands."""

    endpoint = "/api/system/info"

    def __init__(
        self,
        session: ClientSession,
        host: str,
        request_timeout: float = DEFAULT_REQUEST_TIMEOUT,
    ) -> None:
        """Initialize the adapter with Home Assistant's shared HTTP session."""
        self._session = session
        self._host = normalize_host(host)
        self._base_url = self._host if "://" in self._host else f"http://{self._host}"
        self._timeout = request_timeout
        self._last_identity: MinerIdentity | None = None

    async def async_probe(self) -> MinerIdentity:
        """Fetch the endpoint and identify the AxeOS miner."""
        payload = await self._async_request()
        self._last_identity = parse_identity(payload, self._host)
        return self._last_identity

    async def async_get_snapshot(self) -> MinerSnapshot:
        """Fetch and normalize one read-only AxeOS snapshot."""
        payload = await self._async_request()
        identity = parse_identity(payload, self._host)
        self._last_identity = identity
        return parse_snapshot(payload, identity)

    async def async_get_capabilities(self) -> CapabilitySet:
        """Return capabilities proven by the M00 read-only contract."""
        disabled_reason = "M00 is read-only; command adapters are not implemented"
        supported = [
            Capability(
                CapabilityId.READ_TELEMETRY,
                SupportStatus.SUPPORTED,
                f"GET {self.endpoint}",
            ),
            Capability(
                CapabilityId.READ_FIRMWARE_INFORMATION,
                SupportStatus.SUPPORTED,
                f"GET {self.endpoint}",
            ),
        ]
        unsupported = [
            Capability(
                capability_id,
                SupportStatus.UNSUPPORTED,
                "read-only M00 contract",
                disabled_reason,
            )
            for capability_id in (
                CapabilityId.RESTART,
                CapabilityId.PAUSE_MINING,
                CapabilityId.CHANGE_POOL,
                CapabilityId.SET_ASIC_FREQUENCY,
                CapabilityId.SET_CORE_VOLTAGE,
                CapabilityId.FIRMWARE_UPDATE,
            )
        ]
        return CapabilitySet.from_capabilities(*supported, *unsupported)

    async def _async_request(self) -> dict[str, Any]:
        """Issue the single supported GET request."""
        try:
            async with self._session.get(
                f"{self._base_url}{self.endpoint}",
                timeout=ClientTimeout(total=self._timeout),
            ) as response:
                response.raise_for_status()
                try:
                    payload = await response.json(content_type=None)
                except (TypeError, ValueError) as err:
                    raise MinerProtocolError("AxeOS returned invalid JSON") from err
        except TimeoutError as err:
            raise MinerTimeoutError("AxeOS request timed out") from err
        except ClientResponseError as err:
            raise MinerConnectionError(
                f"AxeOS HTTP request failed with status {err.status}"
            ) from err
        except ClientError as err:
            raise MinerConnectionError("AxeOS connection failed") from err
        if not isinstance(payload, dict):
            raise MinerProtocolError("AxeOS response must be a JSON object")
        return payload


def normalize_host(host: str) -> str:
    """Normalize a user supplied host without retaining credentials."""
    value = host.strip().rstrip("/")
    if not value:
        raise MinerInvalidDataError("host must not be empty")
    if "@" in value:
        raise MinerInvalidDataError("credentials in host are not supported")
    return value


def parse_identity(payload: dict[str, Any], host: str) -> MinerIdentity:
    """Validate and normalize AxeOS identity fields."""
    model = _optional_text(payload, "deviceModel") or _optional_text(
        payload, "boardVersion"
    )
    firmware = _optional_text(payload, "firmwareFamily")
    version = _optional_text(payload, "version")
    if firmware and firmware.casefold() != FIRMWARE_AXEOS:
        raise MinerUnsupportedFirmwareError("response identifies a different firmware")
    if not firmware and not model:
        raise MinerUnsupportedFirmwareError("AxeOS firmware could not be identified")
    model_lower = (model or "").casefold()
    if "axe" not in model_lower and not firmware:
        raise MinerUnsupportedFirmwareError("response is not an identified AxeOS model")

    source_value = None
    identity_source = "firmware-host-fallback"
    for key in ("serialNumber", "serial", "deviceId", "asicSerialNumber"):
        if value := _optional_text(payload, key):
            source_value = value
            identity_source = f"axeos-{key}"
            break
    if source_value is None and (
        mac := _optional_text(payload, "macAddr")
        or _optional_text(payload, "macAddress")
    ):
        source_value = mac
        identity_source = "axeos-macAddr"
    if source_value is None:
        source_value = normalize_host(host).casefold()
    stable_hardware_id = hashlib.sha256(source_value.encode("utf-8")).hexdigest()
    miner_id = f"axeos-{stable_hardware_id[:20]}"
    return MinerIdentity(
        miner_id=miner_id,
        manufacturer="Open-source Bitcoin miner",
        model=model or "AxeOS miner",
        hardware_revision=_optional_text(payload, "boardVersion"),
        firmware_family=FIRMWARE_AXEOS,
        firmware_version=version,
        stable_hardware_id=stable_hardware_id,
        identity_source=identity_source,
    )


def parse_snapshot(
    payload: dict[str, Any], identity: MinerIdentity | None = None
) -> MinerSnapshot:
    """Normalize a validated AxeOS response."""
    now = datetime.now(UTC)
    identity = identity or parse_identity(payload, "synthetic")
    return MinerSnapshot(
        identity=identity,
        connection_state=MinerConnectionState.ONLINE,
        hashrate=_numeric_measurement(
            payload.get("hashRate"),
            source_id="hashRate",
            unit_from="GH/s",
            unit_to="H/s",
            observed_at=now,
        ),
        hashrate_1m=_numeric_measurement(
            payload.get("hashRate_1m"),
            source_id="hashRate_1m",
            unit_from="GH/s",
            unit_to="H/s",
            observed_at=now,
        ),
        hashrate_10m=_numeric_measurement(
            payload.get("hashRate_10m"),
            source_id="hashRate_10m",
            unit_from="GH/s",
            unit_to="H/s",
            observed_at=now,
        ),
        hashrate_1h=_numeric_measurement(
            payload.get("hashRate_1h"),
            source_id="hashRate_1h",
            unit_from="GH/s",
            unit_to="H/s",
            observed_at=now,
        ),
        hashrate_1d=_numeric_measurement(
            payload.get("hashRate_1d"),
            source_id="hashRate_1d",
            unit_from="GH/s",
            unit_to="H/s",
            observed_at=now,
        ),
        power=_numeric_measurement(
            payload.get("power"),
            source_id="power",
            unit_from="W",
            unit_to="W",
            observed_at=now,
        ),
        chip_temperature=_numeric_measurement(
            payload.get("temp"),
            source_id="temp",
            unit_from="°C",
            unit_to="°C",
            observed_at=now,
        ),
        vr_temperature=_numeric_measurement(
            payload.get("vrTemp"),
            source_id="vrTemp",
            unit_from="°C",
            unit_to="°C",
            observed_at=now,
        ),
        fan_speed=_numeric_measurement(
            payload.get("fanrpm", payload.get("fanspeed")),
            source_id="fanrpm" if payload.get("fanrpm") is not None else "fanspeed",
            unit_from="RPM",
            unit_to="RPM",
            observed_at=now,
        ),
        accepted_shares=_counter(payload.get("sharesAccepted"), "sharesAccepted"),
        rejected_shares=_counter(payload.get("sharesRejected"), "sharesRejected"),
        uptime_seconds=_counter(payload.get("uptimeSeconds"), "uptimeSeconds"),
        active_pool=_optional_text(payload, "stratumURL"),
        observed_at=now,
        pool_configurations=parse_pool_configurations(payload),
        frequency=_numeric_measurement(
            payload.get("frequency"),
            source_id="frequency",
            unit_from="MHz",
            unit_to="MHz",
            observed_at=now,
        ),
        voltage=_numeric_measurement(
            payload.get("voltage"),
            source_id="voltage",
            unit_from="mV",
            unit_to="V",
            observed_at=now,
        ),
        current=_numeric_measurement(
            payload.get("current"),
            source_id="current",
            unit_from="mA",
            unit_to="A",
            observed_at=now,
        ),
        core_voltage=_numeric_measurement(
            payload.get("coreVoltage"),
            source_id="coreVoltage",
            unit_from="mV",
            unit_to="mV",
            observed_at=now,
        ),
        core_voltage_actual=_numeric_measurement(
            payload.get("coreVoltageActual"),
            source_id="coreVoltageActual",
            unit_from="mV",
            unit_to="mV",
            observed_at=now,
        ),
        fan_speed_percent=_numeric_measurement(
            payload.get("fanspeed") if payload.get("fanrpm") is not None else None,
            source_id="fanspeed",
            unit_from="%",
            unit_to="%",
            observed_at=now,
        ),
        fan_rpm=_numeric_measurement(
            payload.get("fanrpm"),
            source_id="fanrpm",
            unit_from="RPM",
            unit_to="RPM",
            observed_at=now,
        ),
        fan_speed_2_percent=_numeric_measurement(
            payload.get("fanspeed2"),
            source_id="fanspeed2",
            unit_from="%",
            unit_to="%",
            observed_at=now,
        ),
        fan_rpm_2=_numeric_measurement(
            payload.get("fanrpm2"),
            source_id="fanrpm2",
            unit_from="RPM",
            unit_to="RPM",
            observed_at=now,
        ),
        best_difficulty=_counter(payload.get("bestDiff"), "bestDiff"),
        best_session_difficulty=_counter(
            payload.get("bestSessionDiff"), "bestSessionDiff"
        ),
        found_blocks=_counter(payload.get("foundBlocks"), "foundBlocks"),
        total_found_blocks=_counter(
            payload.get("totalFoundBlocks"), "totalFoundBlocks"
        ),
        hostname=_optional_text(payload, "hostname"),
        wifi_rssi=_numeric_measurement(
            payload.get("wifiRSSI"),
            source_id="wifiRSSI",
            unit_from="dBm",
            unit_to="dBm",
            observed_at=now,
        ),
        using_fallback_pool=_using_fallback_pool(payload),
        stratum_connected=_stratum_connected(payload),
    )


def parse_pool_configurations(
    payload: dict[str, Any],
) -> tuple[MinerPoolConfiguration, ...]:
    """Read supported AxeOS-style primary and secondary pool fields."""
    configurations: list[MinerPoolConfiguration] = []
    field_sets = (
        (0, "stratumURL", "stratumPort", "stratumUser", "isStratumConnected"),
        (
            1,
            "fallbackStratumURL",
            "fallbackStratumPort",
            "fallbackStratumUser",
            "isFallbackStratumConnected",
        ),
        (
            1,
            "stratumURL2",
            "stratumPort2",
            "stratumUser2",
            "isStratumConnected2",
        ),
    )
    for priority, host_field, port_field, user_field, connection_field in field_sets:
        host = _optional_text(payload, host_field)
        if host is None or any(
            configuration.priority == priority and configuration.host == host
            for configuration in configurations
        ):
            continue
        port = _optional_port(payload, port_field, host)
        configurations.append(
            MinerPoolConfiguration(
                priority=priority,
                host=_without_port(host),
                port=port,
                username=_optional_text(payload, user_field),
                connected=_optional_bool(payload, connection_field),
            )
        )
    return tuple(configurations)


def _numeric_measurement(
    value: object,
    *,
    source_id: str,
    unit_from: str,
    unit_to: str,
    observed_at: datetime,
) -> Measurement | None:
    """Convert one known numeric field and retain missing/invalid semantics."""
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        raise MinerInvalidDataError(f"{source_id} must be numeric")
    try:
        number = float(value)
    except (TypeError, ValueError) as err:
        raise MinerInvalidDataError(f"{source_id} must be numeric") from err
    from decimal import Decimal

    decimal_value = Decimal(str(number))
    if not decimal_value.is_finite():
        raise MinerInvalidDataError(f"{source_id} must be finite")
    if (unit_from, unit_to) == ("mV", "V"):
        decimal_value /= 1000
    elif (unit_from, unit_to) == ("mA", "A"):
        decimal_value /= 1000
    elif unit_from != unit_to:
        decimal_value = convert_unit(decimal_value, unit_from, unit_to)
    return Measurement(
        value=decimal_value,
        unit=unit_to,
        observed_at=observed_at,
        source_id=source_id,
        quality=DataQuality.VALID,
    )


def _counter(value: object, field: str) -> int | None:
    """Normalize a non-negative integer counter."""
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        raise MinerInvalidDataError(f"{field} must be a non-negative integer")
    try:
        integer = int(value)
    except (TypeError, ValueError) as err:
        raise MinerInvalidDataError(f"{field} must be a non-negative integer") from err
    if integer < 0 or str(value).strip() not in {str(integer), f"{integer}.0"}:
        return None
    return integer


def _optional_text(payload: dict[str, Any], field: str) -> str | None:
    """Read a non-empty scalar text field."""
    value = payload.get(field)
    if value is None or isinstance(value, (dict, list, bool)):
        return None
    text = str(value).strip()
    return text or None


def _optional_port(payload: dict[str, Any], field: str, host: str) -> int | None:
    value = payload.get(field)
    if value is not None and value != "":
        if isinstance(value, bool):
            return None
        try:
            port = int(value)
        except (TypeError, ValueError):
            return None
        return port if 1 <= port <= 65535 else None
    if ":" not in host.rsplit("/", 1)[-1]:
        return None
    raw_port = host.rsplit(":", 1)[-1]
    return int(raw_port) if raw_port.isdigit() and 1 <= int(raw_port) <= 65535 else None


def _without_port(host: str) -> str:
    if host.count(":") == 1:
        candidate, raw_port = host.rsplit(":", 1)
        if raw_port.isdigit():
            return candidate
    return host


def _optional_bool(payload: dict[str, Any], field: str) -> bool | None:
    value = payload.get(field)
    return value if isinstance(value, bool) else None


def _stratum_connected(payload: dict[str, Any]) -> bool | None:
    """Read modern nested pool state with a conservative legacy fallback."""
    stratum = payload.get("stratum")
    if isinstance(stratum, dict) and isinstance(stratum.get("pools"), list):
        states = [
            pool.get("connected")
            for pool in stratum["pools"]
            if isinstance(pool, dict) and isinstance(pool.get("connected"), bool)
        ]
        if states:
            return any(states)
    return _optional_bool(payload, "isStratumConnected")


def _using_fallback_pool(payload: dict[str, Any]) -> bool | None:
    """Read the explicit failover indicator without inferring it."""
    stratum = payload.get("stratum")
    if isinstance(stratum, dict) and isinstance(stratum.get("usingFallback"), bool):
        return stratum["usingFallback"]
    return _optional_bool(payload, "isUsingFallbackStratum")

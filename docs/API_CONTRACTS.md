# API contracts

## Implemented provider contract

M00 implements one read-only adapter named `axeos`, versioned by constants
`API_CONTRACT_VERSION = 1`. It requests:

```text
GET /api/system/info
```

The response must be a JSON object. The request uses no credentials and has a
10-second timeout. HTTP errors become connection errors; invalid JSON or a
non-object response becomes a protocol error.

## Verification status

The endpoint, fields, and units below are the **implemented M00 hypothesis** for
AxeOS-like firmware. They have not been verified against real hardware or a
declared firmware compatibility matrix. Do not treat the synthetic fixtures in
`tests/fixtures/axeos/` as vendor documentation or captured device output.

### Identity and firmware fields

| Field | Use |
| --- | --- |
| `firmwareFamily` | If present, must equal `axeos` case-insensitively. |
| `deviceModel`, `boardVersion` | Model fallback and hardware revision. |
| `version` | Optional firmware version. |
| `serialNumber`, `serial`, `deviceId`, `asicSerialNumber` | Preferred stable identity, in this order. |
| `macAddress` | Stable identity fallback after serial-like fields. |

Without `firmwareFamily`, a model containing `axe` is accepted. With neither an
identifying firmware nor model, the response is rejected. If no hardware
identifier is present, the normalized host becomes the fallback identity.

### Telemetry fields

| Field | Normalized output |
| --- | --- |
| `hashRate` | H/s; implementation assumes the source unit is GH/s. |
| `power` | W. |
| `temp` | chip temperature in °C. |
| `vrTemp` | VR temperature in °C. |
| `fanspeed` or `fanrpm` | RPM; `fanspeed` wins when both exist. |
| `sharesAccepted` | accepted-share counter. |
| `sharesRejected` | rejected-share counter. |
| `uptimeSeconds` | uptime counter in seconds. |
| `stratumURL` | optional internal pool value; no entity or diagnostics export. |

Missing optional values remain absent. Boolean or non-finite numeric values are
invalid. Counters are accepted only as non-negative integers or decimal strings
ending in `.0`; malformed counters become absent rather than zero.

## Normalized contracts

`MinerIdentity` and `MinerSnapshot` are immutable. Every numeric `Measurement`
contains a Decimal value, canonical unit, timezone-aware timestamp, source
identifier, and `DataQuality`. `ZERO`, `missing`, `unavailable`, and `invalid`
are distinct states. Snapshot observations are normalized to UTC.

## Error taxonomy

- `MinerConnectionError`: HTTP error or connection failure.
- `MinerTimeoutError`: request exceeded the configured timeout.
- `MinerProtocolError`: malformed or incompatible response.
- `MinerUnsupportedFirmwareError`: firmware family cannot be identified as
  supported.
- `MinerInvalidDataError`: a normalized identity or numeric value is invalid.
- `MinerIdentityConflictError`: a stable identity is duplicated or changed.

Unknown exceptions are converted to coordinator update failures without
exposing response bodies.

## Capabilities

`READ_TELEMETRY` and `READ_FIRMWARE_INFORMATION` are supported with the GET
endpoint as evidence. Restart, pause, pool change, ASIC frequency, core
voltage, and firmware update are unsupported. ASIC details and pool
configuration are not declared by the AxeOS adapter and therefore resolve to
unknown. Support is never inferred from a value's presence alone.

## Contract changes

A provider-contract change requires focused synthetic fixtures, unit tests,
documented source-field/unit semantics, and a real-firmware compatibility note.
No command contract may be added without verified effects, rollback behavior,
limits, and safety tests.

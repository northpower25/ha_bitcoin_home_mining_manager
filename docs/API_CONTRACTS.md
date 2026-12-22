# API contracts

## Dashboard contract (M03)

The read-only dashboard projects existing coordinator caches through the
authenticated `bitcoin_home_mining_manager/dashboard/*` WebSocket commands.
Schema version `1` separates configured and available modules, preserves
missing values as `null`, and never exposes provider hosts, credentials,
wallets, or raw payloads. History is fetched from Home Assistant Recorder using
an explicit backend allow-list. See
[M03_API_CONTRACT.md](M03_API_CONTRACT.md).

## OCEAN pool contract (M02)

M02 reads only documented Mempool REST pool resources through the selected,
already configured Mempool provider. It adds 3-day pool listing, OCEAN pool
detail, weekly OCEAN hashrate history, and recent OCEAN blocks. There is no
second HTTP stack. See [OCEAN_API_CONTRACT.md](providers/OCEAN_API_CONTRACT.md).

OCEAN worker/account reads are derived from attributable first-party MDK
implementation evidence for unauthenticated account, statsnap, and full-worker
GETs. The adapter is strict, bounded, and read-only, but its Home Assistant
production lifecycle remains disabled pending review. Synthetic OCEAN fixtures
provide no evidence of live compatibility.

## Mempool provider contract (M01)

Mempool entries use only these read-only endpoints:

- `GET /api/v1/prices`
- `GET /api/v1/difficulty-adjustment`
- `GET /api/blocks/tip/height`
- `GET /api/v1/mining/hashrate/3d`

The first three contracts provide selected `USD`/`EUR` prices, retarget
progress/remaining blocks/estimate, and the integer tip height. For network
hashrate and difficulty, M01 reads only the known `currentHashrate` and
`currentDifficulty` fields of the 3-day mining response. Unknown schema fields
are ignored, and missing or malformed required values fail the coordinator
without being converted to zero.

Requests use the configured absolute HTTP(S) base URL, a 10-second timeout, a
15-second shared TTL, in-flight deduplication, and no retries. HTTP 429, other
HTTP failures, timeouts, invalid JSON, and malformed contracts have distinct
typed errors. M01 does not perform live-network verification in tests.

All Mempool response examples in `tests/fixtures/mempool/` are **synthetic
fixtures** and require verification against a selected real Mempool instance.
See [the provider contract](providers/MEMPOOL_API_CONTRACT.md).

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

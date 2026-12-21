# M00 specification

M01 is implemented alongside this baseline as an independent Mempool
provider. See [M01 implementation](M01_IMPLEMENTATION.md) and the
[provider contract](providers/MEMPOOL_API_CONTRACT.md).

M02 adds read-only public OCEAN pool data through an existing Mempool entry.
Its worker/account adapter is derived from attributable OCEAN MDK evidence,
while the Home Assistant production path remains disabled pending review.

## Status

M00 is implemented as a read-only Home Assistant custom integration. The
implementation is intended for local AxeOS-style `/api/system/info` responses.
It does **not** establish that any particular AxeOS release, hardware model, or
firmware build is compatible: real-device and firmware verification remains
open. Responses in `tests/fixtures/axeos/` are synthetic, not captured traffic.

## Functional scope

- UI config flow that probes one host and creates one config entry.
- Reconfiguration that permits a host change only when the probe returns the
  same stable miner identity.
- One shared Home Assistant HTTP session per instance and one coordinator per
  configured miner.
- Polling every 30 seconds by default; options permit 5–300 seconds.
- Read-only normalized telemetry and connectivity entities.
- Privacy-preserving config-entry diagnostics.
- In-memory duplicate-identity detection for multiple config entries.
- Capability declarations for read telemetry and firmware information; command
  capabilities are explicitly unsupported.

## Out of scope

M00 does not implement discovery, authentication, pool or wallet management,
restarts, pause/resume, power/frequency/voltage controls, firmware updates,
services, repairs, fleet entities, persistent registries, or command adapters.
The internal fleet aggregation helper is not exposed as a Home Assistant
service or entity.

## Lifecycle

Setup probes the configured endpoint, verifies the stored `miner_id`, registers
the identity, performs a first coordinator refresh, and forwards the sensor and
binary-sensor platforms. Unload removes the registration and shuts down the
coordinator only after its platforms unload successfully.

## Compatibility contract

- Home Assistant: minimum target `2024.12.0`; not yet verified across releases.
- Python: project target `>=3.13`.
- Firmware family: `axeos` only.
- Transport: local HTTP(S) GET through aiohttp; a missing scheme defaults to
  `http`.
- Request timeout: 10 seconds.
- Authentication: not implemented. Credentials embedded in a host are
  rejected.

## Safety

M00 never sends a device command. This does not make it an electrical, thermal,
or operational safety system. Keep miner-local protections, ventilation,
electrical protection, and emergency procedures independent of Home Assistant.

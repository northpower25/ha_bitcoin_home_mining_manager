# Architecture

## Runtime composition

| Component | Responsibility |
| --- | --- |
| `config_flow.py` | Select a provider first, then validate and persist either miner identity data or an independent Mempool endpoint. |
| `adapters/axeos.py` | Perform the only implemented protocol call and normalize identity and telemetry. |
| `coordinator.py` | Serialize polling, bound the interval, translate provider errors, and retain update health. |
| `device_manager.py` | Register unique stable identities for the lifetime of one Home Assistant instance. |
| `sensor.py` | Create coordinator-backed optional telemetry entities from the first successful snapshot. |
| `binary_sensor.py` | Expose normalized connectivity independently of individual measurements. |
| `diagnostics.py` | Export an allow-listed, privacy-preserving snapshot of state and capabilities. |
| `models/` | Define immutable identity, measurement, capability, and error contracts. |
| `services/aggregation.py` | Pure, internal fleet aggregation helper; currently not registered with Home Assistant. |

`async_setup` stores an `IntegrationData` object in `hass.data`; each loaded
entry stores typed runtime data in `entry.runtime_data`. Setup, reload, and
unload are entry-scoped so one provider does not own another provider's
lifecycle.

The user flow has one provider-selection step followed by provider-specific
miner or Mempool schemas. Miner validation only probes AxeOS identity; Mempool
validation only reads the documented price endpoint. Config entries persist
an explicit `provider_type`, while legacy entries with no type continue to
resolve as miners.

Mempool entries use the same entry-scoped runtime contract but own a read-only
provider, a cache, and three coordinators. The provider executes endpoint
requests; price, network, and difficulty coordinators translate errors
independently. Mempool state has no dependency on miner runtime state.

OCEAN entries depend on the selected loaded Mempool entry and wrap its
`async_get_json` cache. They own no HTTP session and never close the shared
provider. A pool coordinator fetches pool-level summary/history/blocks.
Account-enabled entries additionally own one deduplicated read-only
`OceanWorkerProvider` and one coordinator per hashed wallet identity. They use
Home Assistant's shared `aiohttp` session, poll every 60 seconds by default,
bound requests at 10 seconds, back off failures exponentially, and cancel
coherently on unload. This path is independent from local miner hardware and
Mempool pool data.

Pool-account runtime data uses independent 900-second info, 300-second block,
and 3600-second history coordinators. Before a selected Mempool entry unloads,
all loaded OCEAN dependents are unloaded. Loading/reloading that source then
restores dependent pool-account entries after the shared provider is ready.
Legacy pool-only entries continue to use the Mempool-derived coordinators only.

## Request path

1. The config flow or coordinator invokes an `AxeOSAdapter` operation.
2. The adapter sends `GET <base-url>/api/system/info` with a 10-second total
   timeout.
3. The adapter validates the JSON object and identity, then maps known fields
   to canonical units and typed models.
4. The coordinator converts recognized provider exceptions to
   `UpdateFailed` and exposes availability to Home Assistant entities.
5. Entities read the latest `MinerSnapshot`; they do not issue network requests
   or mutate provider state.

## Identity

Stable identity prefers `serialNumber`, `serial`, `deviceId`, or
`asicSerialNumber`, then `macAddress`. If none is present, a hash derived from
the normalized host is used. The generated `miner_id` is the `axeos-` prefix
plus 20 hexadecimal characters of a SHA-256 stable hardware identifier.

The host fallback is intentionally weaker: a new address looks like a new
miner, and reconfiguration enforces same-identity behavior.

## Entity identity

Entity unique IDs use `<miner_id>:<entity-key>`. Device registry identifiers
use the integration domain and `miner_id`. Optional entities are created only
when their source field is present in the first successful snapshot; once
created, an invalid or unavailable value makes that entity unavailable.

## State and failure boundaries

Vendor field names stop at the adapter. Normalized measurements use H/s, W, °C,
RPM, seconds, and share counts. Invalid numeric telemetry fails an update;
missing optional telemetry remains absent. Unknown coordinator state is not
converted into an optimistic online state or a permission to write.

See [API_CONTRACTS.md](API_CONTRACTS.md) and [ENTITY_CONTRACTS.md](ENTITY_CONTRACTS.md)
for the public boundaries and [SECURITY.md](SECURITY.md) for the trust model.

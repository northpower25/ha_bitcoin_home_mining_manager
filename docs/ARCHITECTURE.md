# Architecture

## Runtime composition

| Component | Responsibility |
| --- | --- |
| `config_flow.py` | Select a provider first, then validate independent miner, Mempool, pool, or energy/tariff entries. |
| `adapters/axeos.py` | Perform the only implemented protocol call and normalize identity and telemetry. |
| `coordinator.py` | Serialize polling, bound the interval, translate provider errors, and retain update health. |
| `device_manager.py` | Register unique stable identities for the lifetime of one Home Assistant instance. |
| `sensor.py` | Create coordinator-backed optional telemetry entities from the first successful snapshot. |
| `binary_sensor.py` | Expose normalized connectivity independently of individual measurements. |
| `diagnostics.py` | Export an allow-listed, privacy-preserving snapshot of state and capabilities. |
| `models/` | Define immutable identity, measurement, capability, and error contracts. |
| `services/aggregation.py` | Pure, internal fleet aggregation helper; currently not registered with Home Assistant. |
| `services/worker_matching.py` | Persist conservative manual mappings and reconcile provider-specific automatic OCEAN matches. |
| `models/setup_plan.py` | Define the versioned, typed guided-setup plan and deterministic status values. |
| `services/setup_inventory.py` | Build a sanitized read-only inventory of provider entries and availability. |
| `services/setup_planner.py` / `setup_dependencies.py` | Resolve module prerequisites, reusable entries, progress, and the next action. |
| `services/setup_resume.py` | Persist one allow-listed setup plan in Home Assistant storage and reject malformed/obsolete data. |
| `adapters/energy/` | Read existing Home Assistant price entities or fixed tariffs without writes or provider API clients. |
| `coordinators/energy.py` | Serialize event-driven tariff refreshes and bound listener/read lifetime. |
| `services/energy_*`, `services/tariff_*` | Resolve assignments and compute gap-aware, currency-safe energy and cost results. |
| `models/dashboard.py` / `services/dashboard_snapshot.py` | Build immutable, privacy-filtered schema-v1 projections from existing coordinator caches only. |
| `websocket_api.py` | Expose authenticated read-only dashboard commands and coordinator subscriptions. |
| `frontend.py` / `frontend/src/` | Register the shared panel, Lovelace card, and versioned static frontend modules. |

`async_setup` stores an `IntegrationData` object in `hass.data`; each loaded
entry stores typed runtime data in `entry.runtime_data`. Setup, reload, and
unload are entry-scoped so one provider does not own another provider's
lifecycle.

Dashboard setup is integration-wide rather than entry-owned. The panel and
card registration are idempotent; subscriptions reconcile their coordinator
listeners after entry setup, reload, and unload. Neither the snapshot service
nor frontend opens provider connections or stores a second history database.

The native user flow supports independent provider paths. Miner
validation only probes AxeOS identity; Mempool validation only reads the
documented price endpoint. Config entries persist an explicit `provider_type`,
while legacy entries with no type continue to resolve as miners.

The supported Home Assistant 2024.12 flow lifecycle creates one entry per
flow. Guided setup coordinates rather than combines those entries. It stores a
versioned plan, inventories current entry state, and routes exactly one action
through an existing provider flow. It never instantiates `ConfigEntry` directly
or writes unrelated entries through private APIs. The flow state and
persistence boundary are specified in
[SETUP_FLOW.md](SETUP_FLOW.md) and
[CONFIG_ENTRY_CONTRACTS.md](CONFIG_ENTRY_CONTRACTS.md).

The separately configured entry types are deliberate architecture boundaries:

- a miner entry represents one physical device;
- a Mempool entry represents one network data endpoint;
- a pool-account entry represents one provider/account identity; and
- a worker device is a logical child of that account; and
- an energy entry represents one reusable tariff profile and assignment.

Worker devices and worker entities must never reuse a miner entry or miner
device identifier. A single miner may therefore retain multiple mappings, one
per pool and account. The pool account's polling adapter remains the authority
for worker availability. Missing workers are retained and automatic mappings
are marked stale only after a successful provider observation.

## Miner pool observation and matching

The AxeOS adapter exposes only fields present in the synthetic parser contract:
the primary and supported fallback Stratum endpoint, port, username, and
connection flag. These are parser hypotheses, not verified vendor contracts.
The OCEAN matcher checks the OCEAN-specific `account.worker` convention against
the configured account. It does not generically split arbitrary provider
usernames.

Manual mappings have priority and can be corrected from the pool-account
options flow. An automatic mapping is created only when the configured account
and one exact worker identity are unambiguous. Short provider outages do not
invoke reconciliation; miners retain their last validated telemetry for up to
two configured polling intervals.

Discovery is an optional bounded scan of a private IPv4 `/32` through `/24`
network. Every candidate is validated with the same AxeOS firmware response
used during manual setup; unsupported and invalid responses are ignored. The
scan has short per-request timeouts and bounded parallelism. No public network
or unrestricted subnet is accepted. mDNS and DHCP matching remain disabled
until concrete service names or OUIs are verified. Manual host entry remains
available and equivalent.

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

Energy entries are independent of both miner and network runtimes. Their HA
adapter observes configured entities, normalizes explicit units, and emits
immutable tariff snapshots. Pure accounting services split power integration
at tariff boundaries and never aggregate mixed currencies. The coordinator
coalesces state events without overlapping reads, while the entry teardown
removes every listener. Native Recorder, Integral Helper, and Utility Meter
entities remain preferred for deployment-specific history, but no historical
tariff change is applied retroactively.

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

## Config-entry migration

Schema version 2 only fills a missing `provider_type` on legacy entries. It
does not change config-entry IDs, config-entry unique IDs, device identifiers,
or entity unique IDs. In particular, OCEAN account and worker IDs remain bound
to the existing provider identity, and Mempool source changes do not alter an
account's identity. Unsupported future schema versions are rejected rather
than migrated optimistically.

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

# M03 dashboard API contract

## Transport and versioning

M03 is read-only and uses Home Assistant's authenticated WebSocket
connection. The frontend never contacts a miner, Mempool, OCEAN, or an energy
provider directly. The current backend and frontend support schema version
`1`; the frontend rejects other versions.

The versioned frontend modules are served from:

- `/bitcoin_home_mining_manager/v1/mining-dashboard.js`
- `/bitcoin_home_mining_manager/v1/mining-card.js`

## Commands

| Command | Result |
| --- | --- |
| `bitcoin_home_mining_manager/dashboard/get` | Complete dashboard snapshot |
| `bitcoin_home_mining_manager/dashboard/miners` | Loaded and configured miner projections |
| `bitcoin_home_mining_manager/dashboard/miner` | One miner selected by `miner_id` |
| `bitcoin_home_mining_manager/dashboard/pools` | Public pool and privacy-filtered account/worker aggregate |
| `bitcoin_home_mining_manager/dashboard/network` | Mempool-backed network observations |
| `bitcoin_home_mining_manager/dashboard/energy` | Configured energy/tariff observations |
| `bitcoin_home_mining_manager/dashboard/subscribe` | Initial snapshot followed by bounded coordinator events |
| `bitcoin_home_mining_manager/dashboard/unsubscribe` | Explicit listener cleanup |

Unknown miner IDs return `not_found`. Invalid input uses Home Assistant's
WebSocket validation. Snapshot-building failures return a controlled
`home_assistant_error` without provider details.

## Snapshot

Every complete response contains `schema_version`, `generated_at`,
capabilities, fleet totals, miners, pools, network, energy, and alerts.
Capabilities distinguish `*_configured` from `*_available`.

Miner measurements are normalized in H/s, W, °C, frequency/voltage/current
source units, and non-negative counters. Missing values remain `null`; zero is
never substituted for unknown. Data quality is one of `valid`, `stale`,
`estimated`, `unavailable`, `invalid`, or `unknown`.

Pool account data never contains account IDs, payout addresses, credentials,
private pool URLs, or raw upstream responses. Worker and miner mappings expose
only stable display-safe IDs already present in the integration registry.

`history_entities` is an allow-list of integration-owned Home Assistant
entity IDs. Miner history currently permits hashrate, power, ASIC temperature,
and VR temperature entities when Home Assistant registered them. The frontend
may use these IDs with the native `history/history_during_period` WebSocket
command. History requests are batched to twelve entities and no attributes.
The `all` frontend range uses the complete available Recorder history rather
than a synthetic extension of the current time window; large responses are
downsampled in the browser while retaining gaps and extrema. Home Assistant
Recorder remains the only history store.

All examples and test observations are synthetic fixtures and do not establish
miner, firmware, Mempool, OCEAN, or tariff compatibility on real systems.


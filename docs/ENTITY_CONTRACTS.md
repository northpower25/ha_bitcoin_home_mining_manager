# Entity contracts

## M04 energy tariff entities

Energy provider entities use stable unique IDs
`bitcoin_home_mining_manager:{provider_instance_id}:{entity-key}`. They expose:

| Entity key | Unit | Device class | State class | Availability/data source |
| --- | --- | --- | --- | --- |
| `electricity_price_current` | configured currency/kWh | monetary | — | validated current/fixed tariff |
| `electricity_price_next` | configured currency/kWh | monetary | — | next validated forecast interval |
| `electricity_price_next_change` | timestamp | timestamp | — | next interval start |
| `effective_miner_tariff` | — | — | — | tariff profile name |
| `energy_data_quality` | — | — | — | normalized tariff data quality |
| `miner_power` | W | power | measurement | selected explicit power source |
| `miner_energy_total`, `miner_energy_today` | kWh | energy | total increasing / measurement | native/derived accounting contract |
| `miner_energy_cost_today`, `miner_energy_cost_month` | currency | monetary | total | accounting snapshot |
| `site_energy_total` | kWh | energy | total increasing | currency-independent site aggregate |
| `site_energy_cost_today` | currency | monetary | total | single-currency site aggregate |
| `fleet_power_total` | W | power | measurement | complete fleet power aggregate |
| `fleet_energy_total` | kWh | energy | total increasing | fleet accounting |
| `fleet_energy_cost_today`, `fleet_energy_cost_month` | currency | monetary | total | single-currency fleet aggregate |

Unknown or unavailable values stay unavailable and are never represented as
artificial zero. Cost aggregates with multiple currencies stay unavailable.
The energy-accounting contract intentionally avoids duplicate use of a shared
meter. Recorder and utility-meter behavior is deployment-specific and must be
verified independently.

## M02 OCEAN pool entities

OCEAN entries expose `ocean_pool_hashrate` (stored internally as H/s and
displayed as EH/s), `ocean_network_share`, `ocean_blocks_24h`,
`ocean_blocks_7d`, `ocean_last_block_height`, `ocean_last_block_time`, and the
availability entity `ocean_pool_available`. Account-enabled entries also expose
the live-confirmed 60, 300, 600, 1,800, 3,600, 43,200, and 86,400-second
hashrate windows when present, displayed as GH/s with at most three decimal
places, the API-provided active worker count, one set
of worker hashrate-window sensors per exact opaque worker key, the last
successful update time, a data-quality sensor, and `ocean_api_available`.
No command or alarm controls exist. Missing values are unavailable rather than
zero.

Worker and account unique IDs are derived from hashes; raw wallet and worker
identifiers are not used in unique IDs or diagnostics. Worker activity remains
an internally labelled, explicitly derived state and has no entity claim.
`unpaid`, payout details, shares, best-share values, and histories remain
blocked pending independent contract and unit acceptance.

Each discovered worker also exposes diagnostic entities for assigned miner,
assignment status, and last confirmation. These relationships use the
integration-scoped mapping store, not `via_device`.

Pool info, blocks, and history polling can be configured independently from
the OCEAN entry options. Their stored mappings are aggregate-only in
diagnostics and are not exposed as entity attributes.

## Mempool entities (M01)

Mempool entity unique IDs are:

```text
bitcoin_home_mining_manager:{provider_instance_id}:{metric_key}
```

The provider ID is derived from a normalized base URL. Mempool entities are
independent of miner identities and include `btc_price_eur`, `btc_price_usd`,
`block_height`, `network_hashrate`, `network_difficulty`,
`difficulty_adjustment`, `retarget_remaining_blocks`, `retarget_progress`, and
`estimated_retarget`. Network hashrate is displayed as EH/s and percentage
metrics with at most three decimal places. Additional read-only metrics expose
precise/recommended fee bands, mempool transaction count and virtual size,
144-block average fees and rewards, and the latest block's pool name. EUR and
USD are fetched by one shared request and exposed in parallel when selected.
Home Assistant determines final entity IDs.

## Device model

One Home Assistant config entry represents one miner. The device registry uses
the stable `miner_id`; manufacturer is currently normalized as `Open-source
Bitcoin miner`, while model and firmware version come from the probe.

## Connectivity

| Entity key | Platform | Device class | Meaning |
| --- | --- | --- | --- |
| `miner_online` | binary sensor | connectivity | `on` for normalized `online`, `off` for `offline`, unavailable for `unknown` or coordinator failure. |

## Sensors

All optional sensors are created only if their first snapshot contains that
field. The entities then remain registered and become unavailable when a value
is missing, invalid, or unavailable.

| Entity key | Unit | Device class | State class | Source |
| --- | --- | --- | --- | --- |
| `hashrate` | H/s | — | measurement | `hashRate` converted from assumed GH/s |
| `hashrate_1m`, `hashrate_10m`, `hashrate_1h`, `hashrate_1d` | H/s internally, GH/s display | — | measurement | explicit firmware averaging windows |
| `power` | W | power | measurement | `power` |
| `chip_temperature` | °C | temperature | measurement | `temp` |
| `vr_temperature` | °C | temperature | measurement | `vrTemp` |
| `fan_speed` | RPM | — | measurement | `fanspeed`, then `fanrpm` |
| `fan_speed_percent`, `fan_speed_2_percent` | % | — | measurement | `fanspeed`, `fanspeed2` |
| `fan_rpm`, `fan_rpm_2` | RPM | — | measurement | `fanrpm`, `fanrpm2` |
| `frequency` | MHz | — | measurement | `frequency` |
| `voltage`, `current` | V, A | voltage, current | measurement | `voltage` and `current` converted from millivolts/milliamps |
| `core_voltage`, `core_voltage_actual` | mV | voltage | measurement | explicit core-voltage fields |
| `best_difficulty`, `best_session_difficulty` | — | — | total | explicit difficulty counters |
| `found_blocks`, `total_found_blocks` | blocks | — | total | explicit block counters |
| `hostname`, `wifi_rssi` | text, dBm | signal strength for RSSI | — / measurement | synthetic-contract firmware fields |
| `accepted_shares` | shares | — | total increasing | `sharesAccepted` |
| `rejected_shares` | shares | — | total increasing | `sharesRejected` |
| `uptime` | s | duration | measurement | `uptimeSeconds` |

When a first snapshot contains at least one pool configuration, the miner
device additionally exposes diagnostic entities for primary pool, Stratum port,
pool username, provider-specific OCEAN account and worker identity, assignment
status, and last assignment confirmation. Missing account/worker fields remain
unavailable. These are additive entity IDs; existing sensor keys remain
unchanged.

## Unique IDs and translations

Unique IDs are:

```text
<miner_id>:online
<miner_id>:<sensor-key>
```

Entity names use Home Assistant translation keys provided in English and
German. A persisted identity change or unique-ID convention change requires a
tested migration; M00 contains no migration for an old release.

## Availability

Coordinator failure marks coordinator-backed entities unavailable. A
connectivity entity separately preserves the normalized connection state and
is unavailable for unknown state. Entities do not convert stale or missing
values into zero. No control entities are exposed in M00.

## Diagnostics

Diagnostics include identity metadata, coordinator health, per-field quality,
and capability evidence. They do not include host, pool, raw provider payload,
credential, or network data. An allowed identity identifier is a pseudonymous
hash-derived ID, not a raw serial/MAC value.

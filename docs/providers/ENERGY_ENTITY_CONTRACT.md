# Energy entity contract

M04 energy data is read-only. The integration never calls a service to switch a
miner, smart plug, inverter, or battery.

## Price entities

An energy entry uses one explicit Home Assistant entity for a dynamic tariff.
The numeric state must have a documented `unit_of_measurement`. Supported
normalizations are:

- `<ISO currency>/kWh`, with no currency conversion;
- `ct/kWh`, converted to one hundredth of the configured currency; and
- `<ISO currency>/MWh`, divided by 1000.

Finite zero and negative prices are accepted. Unsupported or mismatched units,
missing units, `unknown`, `unavailable`, malformed values, and stale values are
kept distinct. Missing values are never replaced by zero.

For `dynamic_intervals`, the source entity may expose `intervals`, `prices`, or
`forecast` as a non-empty list. Each object needs timezone-aware `start`/`end`
(or `starts_at`/`ends_at`, `from`/`to`) and `price`/`value`. The entity unit
applies to every interval. Intervals are half-open `[start, end)`, normalized
to UTC, and checked for gaps and overlaps before accounting. These generic
attribute shapes are integration contracts, not claims that a particular
Tibber, Octopus, Shelly, or Tasmota release supports them.

## Tariffs and assignment

Tariff profiles are independent reusable objects. Supported types are `fixed`,
`dynamic_entity`, `dynamic_intervals`, and `island_fixed`. Island operation is
an explicitly entered cost model, not assumed free electricity.

Assignments are resolved deterministically in this order: miner, group, site,
global. The highest configured group priority wins; equal-priority different
tariffs produce a conflict and no random choice. A configured fallback is used
only when explicitly enabled and remains marked estimated.

## Metering and accounting

Primary-source selection is deterministic: calibrated cumulative energy
meter, external power meter, miner-internal power, then explicit model
estimate. One source is selected per miner to avoid double counting. Shared
meters need a documented allocation; this milestone never infers one.

Power is integrated as `kWh = sum(W * elapsed seconds) / 3,600,000`. Costs are
the sum of interval energy multiplied by the price in the same interval.
Samples are not carried beyond their validity. Unknown prices create
unpriced/partial accounting rather than zero cost. Costs in different
currencies are not aggregated.

## Persistence and limitations

Config entries persist profiles and assignments. Accounting models are
deterministic but native Home Assistant Recorder/statistics and a versioned
long-term accounting store are intentionally separate concerns. Historical
bookings must not be rewritten by changing an entry's future tariff settings.
Real device-meter contracts, provider-specific interval attributes, recorder
behavior, and HA statistics compatibility require device/integration-specific
verification.

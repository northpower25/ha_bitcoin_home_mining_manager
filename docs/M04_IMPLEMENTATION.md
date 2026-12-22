# M04 energy and tariff implementation

## Scope

M04 introduces a separate `energy` provider entry. It is read-only and has no
provider HTTP client, hardware command, automation, or rule engine.

The implementation separates:

- immutable tariff, assignment, site, quality, meter, and accounting models;
- strict HA entity price parsing from entities and UI wording;
- pure tariff resolution, interval, meter-selection, accounting, and
  aggregation services;
- an event-driven coordinator with bounded reads and serialized refreshes; and
- config-entry-scoped sensors and privacy-safe diagnostics.

## Configuration

The setup flow selects a tariff name/type/currency, validates either a fixed
price or HA price entity, selects one assignment scope, and shows a review.
Options can update the explicit price/entity, enabled state, fallback, data-age
limit, and assignment fields. Tariff and assignment identities remain stable.

Fixed and island-fixed profiles need no external integration. Dynamic profiles
read existing HA entities; no Tibber, Octopus, inverter, or battery API is
implemented. A fallback is opt-in and can never be inferred from a missing
source.

## Resolution and accounting

Resolution is pure and order-independent. Miner overrides group, group
overrides site, and site overrides global. Ambiguous same-priority group
assignments return a conflict. UTC timestamps and `Decimal` monetary values are
used internally; rounding is a presentation concern.

Energy accounting splits at tariff boundaries, supports zero/negative prices,
preserves unpriced energy as partial, and bounds stale power samples. Fleet,
site, and group aggregation refuses mixed-currency cost totals.

## Home Assistant lifecycle

The HA entity adapter subscribes to state and entity-registry events and
removes both listeners on unload. The coordinator coalesces events, prevents
overlapping reads, and shuts down queued work before closing its adapter.

Energy entity unique IDs use:

```text
bitcoin_home_mining_manager:{provider_instance_id}:{entity-key}
```

Missing values are unavailable; the tariff quality sensor reports explicit
quality states. Native energy/statistics reuse remains preferred for
long-running recorder-backed totals. A local accounting persistence layer is
not used, so changing a future tariff does not silently rewrite historical
costs.

## Extension points

`EnergyCondition`, `ConditionEvaluation`, and `EnergyPolicyContext` provide
typed contracts for M05+ sources and later dashboard conditions. M04 does not
evaluate rules or authorize control. PV opportunity costs, battery discharge
costs, mixed sources, and profitability require separately verified data
contracts and safety review.

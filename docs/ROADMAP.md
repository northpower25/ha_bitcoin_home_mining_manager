# Roadmap

## M04 — implemented foundation

- Independent read-only energy provider entries and fixed/dynamic tariff
  profiles.
- Deterministic miner, group, site, and global tariff resolution with explicit
  fallback and conflict handling.
- Existing HA price entity adaptation, interval validation, gap-aware energy
  accounting, and currency-safe aggregation.
- Typed contracts for future PV, battery, and policy inputs without an active
  rule engine.

Real provider attribute contracts, recorder/statistics behavior, shared-meter
allocation, and production accounting persistence remain deployment-specific
verification items.

## M02 status

The documented, read-only Mempool-backed OCEAN pool-level release is
implemented. OCEAN account and worker APIs remain a future milestone blocked on
official contract evidence, authentication/security review, and real-service
verification.

## M00 — implemented baseline

- Read-only AxeOS-style adapter and synthetic parser fixtures.
- Config flow, host reconfiguration, options flow, and duplicate identity
  handling.
- Coordinator-backed sensors, connectivity, and privacy-preserving
  diagnostics.
- Capability and normalized data models.
- CI, HACS metadata, and project documentation.

## M01 — implemented

- Independent configurable Mempool providers.
- EUR/USD BTC prices, network metrics, and retarget entities.
- Shared cache/in-flight deduplication and separated coordinators.
- Offline synthetic contract, flow, lifecycle, and privacy tests.

Real deployment verification of the Mempool response contracts remains open.

## Before a verified release

1. Verify exact `/api/system/info` schema, units, model, firmware, and error
   behavior on real identified hardware.
2. Add Home Assistant config-flow, setup, reload, unload, options, entity, and
   diagnostics tests.
3. Test request cancellation, stale/unavailable transitions, and setup cleanup.
4. Reconcile Python/Home Assistant dependency compatibility and run the exact
   minimum release matrix.
5. Define a real release version and HACS distribution validation.

## Later milestones

- Additional firmware adapters only when backed by attributable contracts.
- Explicit authentication and safer endpoint/network policy.
- Fleet entities built from the internal aggregation layer.
- Repairs for actionable connection and compatibility errors.
- Carefully scoped command support with proof-backed capabilities, explicit
  user intent, bounded failure behavior, rollback, and hardware tests.

## Non-goals without new evidence

M00 does not imply support for all AxeOS builds, all Bitaxe models, all local
miner firmware, profitability calculations, or autonomous power/thermal
management. Synthetic fixtures are testing artifacts, not compatibility
evidence.

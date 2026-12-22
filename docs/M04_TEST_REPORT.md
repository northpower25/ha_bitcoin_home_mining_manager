# M04 test report

## Environment

Local validation is performed with the Python, Home Assistant, and package
versions in the execution environment. Home Assistant 2024.12.0 and Python
3.13 remain the project minimum targets; this report must not be interpreted
as a complete minimum-version matrix.

## Executed offline tests

Focused M04 tests cover:

- fixed, zero, negative, and unavailable tariff resolution;
- explicit fallback behavior and assignment conflicts;
- UTC half-open intervals, gaps, overlaps, and boundary splitting;
- deterministic tariff-boundary energy/cost calculations;
- stale sample bounds, price gaps, negative costs, and no duplicate counting;
- currency-safe aggregation;
- strict EUR/kWh, ct/kWh, and EUR/MWh parsing;
- unknown/unavailable/invalid entity states and interval attributes;
- event coalescing, non-overlapping reads, cancellation, listener cleanup;
- fixed-tariff config flow and energy-entry setup/unload.

The required reports are generated from actual command output in the pull
request validation section. No live Tibber, Octopus, miner, or meter requests
are made.

Actual final focused commands:

- `ruff check .` — passed.
- `ruff format --check .` — passed for 135 files.
- `pytest -q tests/test_energy_*.py tests/test_tariff_*.py` — 44 passed.
- `pytest -q` — 215 passed; one teardown error in the pre-existing
  `test_successful_user_flow` reports a Home Assistant safe-shutdown thread in
  the local Python 3.12/HA 2024.12 test environment. The assertion reproduces
  when that test runs alone; the project target is Python 3.13.

## Limitations and risks

- Entity attribute contracts are generic and require verification against each
  actual HA tariff integration.
- Price and meter staleness depends on explicit configuration and entity
  timestamps.
- Shared-meter allocation is not inferred and must remain unconfigured rather
  than double counted.
- Recorder/statistics behavior depends on the HA deployment and has not been
  treated as hardware compatibility evidence.
- Historical cost booking persistence and native HA utility-meter reuse need
  deployment-specific verification before production accounting claims.
- Forecast and actual values remain separate; malformed interval data produces
  invalid quality rather than a guessed price.
- Different currencies are deliberately not added.
- No active control or rule engine exists in M04.

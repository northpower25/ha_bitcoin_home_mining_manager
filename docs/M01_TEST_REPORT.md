# M01 test report

Executed in the implementation workspace:

- `ruff check .`
- `ruff format --check .`
- `pytest -q` (66 passed)
- Secret scan (no secrets detected)
- CodeQL for Python (no alerts)

The automated suite used `pytest-homeassistant-custom-component` 0.13.205 and
Home Assistant 2024.12.0. The workspace interpreter was Python 3.12.3;
therefore the project Python 3.13 target is declared but is not verified by
this run.
Exact Home Assistant/Python compatibility beyond the tested harness is not
claimed.

Tests cover the provider-only first form, separate Miner and Mempool steps,
synthetic parsing, malformed values, parallel EUR/USD selection, normalized
provider identity, public frontend-language URL normalization, preserved
reverse-proxy paths, shared cache and in-flight deduplication, rate-limit
typing, config/options flows, separate coordinators, native entities,
diagnostics redaction, reload/unload cleanup, and M00 regression behavior. No
live network or real hardware is used.

Residual restrictions:

- `tests/fixtures/mempool/` is synthetic and needs verification against a real
  Mempool deployment and version.
- The 3-day hashrate contract is intentionally limited to `currentHashrate`
  and `currentDifficulty`; no undocumented pool schemas are accepted.
- Real electrical/thermal safety, miner firmware, and live Mempool behavior
  remain outside this offline test evidence.

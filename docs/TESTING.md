# Testing

## Native config-flow regression coverage

The config-flow tests exercise each independent provider path, duplicate
checks, field-level validation failures, options persistence, and
provider-specific reconfiguration. HTTP and state observations use offline
fixtures only. Guided setup tests cover module prerequisites, existing-entry
inventory decisions, explicit reuse selection, plan serialization, interrupted
flow reconciliation, blocked entries, and safe cancellation. They do not
simulate an unsupported atomic multi-entry transaction.

The exact project targets are Home Assistant 2024.12.0 or newer and Python 3.13
or newer. A local test run must report its exact installed versions; synthetic
fixtures do not verify compatibility with real miner firmware, Mempool
instances, OCEAN accounts, or energy entities.

M02 tests use synthetic `tests/fixtures/ocean/` data. Coverage includes malformed
and partial payloads, UTC normalization, units and satoshi rewards, cache
reuse, evidence-derived OCEAN account/worker parsing and request policy,
ambiguous mappings, stale windows, single-deviation non-alarm behavior, config
flow, lifecycle, diagnostics, and unload. The account/worker fixtures are
derived from attributable OCEAN MDK client behavior, not captured live traffic.
No tests call a live endpoint. The optional Phase-A probe can be run manually
against an explicitly supplied test wallet; it emits an anonymized report and
is not part of the normal test suite. See
[M02_PHASE_A_CONTRACT_REPORT.md](M02_PHASE_A_CONTRACT_REPORT.md).

## Automated checks

Install the test extra and run:

```bash
python3.13 -m pip install -e '.[test]'
ruff check .
ruff format --check .
pytest
```

The Python workflow uses Python 3.13 and runs these checks for pull requests and
the `main` branch. The validation workflow separately runs HACS and hassfest.

## Current suite

The tests cover:

- AxeOS identity and snapshot parsing for valid, partial, invalid-data, and
  unsupported-firmware cases.
- Measurement construction, quality/value consistency, UTC requirements,
  finite-number rejection, and unit conversion.
- Capability evidence, duplicate declaration rejection, and default unknown
  state.
- Multi-miner registration, duplicate identity rejection, and host update.
- Fleet aggregation and weighted efficiency calculations.
- Home Assistant user flow, duplicate config entry, connection failure, and
  invalid polling-option handling.
- Guided setup module selection, dependency order, explicit multi-source reuse,
  additional-miner steps, missing-entry detection, and restart behavior.
- Home Assistant setup, sensor/binary-sensor creation, reload, and unload.
- Coordinator timeout classification, recovery, and invalid intervals.
- Diagnostics exclusion of host, pool, wallet, and raw provider data.
- Synthetic Mempool parser, cache, rate-limit, config/options, lifecycle,
  entity, and diagnostics tests. Exact outcomes are recorded in
  [M01_TEST_REPORT.md](M01_TEST_REPORT.md).

The Home Assistant tests use a mocked aiohttp endpoint. They do not cover
reconfiguration success/failure, every config-flow error, options persistence,
entity value transitions, cancellation, setup-failure cleanup, or all
diagnostics fields. They also do not exercise a real HTTP miner. Those gaps
must not be reported as verified.

## Fixtures

All files under `tests/fixtures/axeos/` are **synthetic fixtures** authored for
deterministic parser tests. Their model names, versions, serials, MACs, host,
pool, and values are invented. They prove normalization behavior only, not that
AxeOS hardware or firmware accepts or emits the exact shape.

All files under `tests/fixtures/mempool/` are also synthetic parser fixtures.
They require real Mempool API and deployment-version verification.

Tests must remain offline. A fixture change requires assertions for the
behavior it models and should state any real-device verification still needed.

## Compatibility and hardware evidence

Home Assistant 2024.12.0 is the minimum target, not a tested-compatibility
claim. A compatibility release should record exact Home Assistant, Python, and
dependency versions, plus HACS/hassfest results. Protocol compatibility needs
separate evidence for:

1. exact miner model and firmware version;
2. endpoint and response fields;
3. units and missing-value behavior;
4. setup, polling, reconfiguration, reload, and unload;
5. entity values and diagnostics redaction; and
6. failure behavior for timeout, malformed response, and firmware mismatch.

No mock or synthetic fixture is a substitute for this evidence.

# Testing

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

The suite is primarily offline unit coverage. It currently does not provide
Home Assistant config-flow, setup/unload, options-flow, entity, diagnostics, or
real HTTP lifecycle tests. Those gaps must not be reported as verified.

## Fixtures

All files under `tests/fixtures/axeos/` are **synthetic fixtures** authored for
deterministic parser tests. Their model names, versions, serials, MACs, host,
pool, and values are invented. They prove normalization behavior only, not that
AxeOS hardware or firmware accepts or emits the exact shape.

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
4. setup, polling, reload, and unload;
5. entity values and diagnostics redaction; and
6. failure behavior for timeout, malformed response, and firmware mismatch.

No mock or synthetic fixture is a substitute for this evidence.

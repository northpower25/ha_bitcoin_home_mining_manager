# Development

## Prerequisites

- Python 3.13 or newer
- Git
- a supported Home Assistant test environment for compatibility work

Home Assistant 2024.12.0 is the minimum project target. It is not yet a verified
compatibility claim.

## Setup

```bash
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e '.[test]'
```

The test extra installs Home Assistant, the Home Assistant custom-component test
helpers, pytest, coverage, and Ruff. Pinning only lower bounds allows a
developer to test a chosen Home Assistant release explicitly. CI and release
validation should record the actual resolved versions.

## Checks

```bash
ruff check .
ruff format --check .
pytest
```

The repository currently has no runtime code or tests, and CI skips pytest until
`tests/` is introduced. Running pytest locally before then exits with its
standard no-tests-collected status. Once added, tests should cover:

- config flow for success and each actionable error;
- setup, unload, update, and cancellation;
- polling intervals, timeout, and unavailable-state transitions;
- entity unique IDs and state attributes;
- every control path, including rejected/unknown state;
- diagnostics redaction; and
- migration paths for changed config entries.

Do not mock the Home Assistant behavior under test when its harness can exercise
it directly.

## Code conventions

- Python 3.13 syntax and type hints.
- Async network I/O only.
- Ruff must pass without blanket suppression.
- Keep vendor protocol handling in a dedicated client.
- Avoid dependencies unless the standard library or Home Assistant does not
  provide the required capability.
- Never place real credentials, tokens, device dumps, or private hostnames in
  fixtures.

## Commits and pull requests

Keep pull requests narrowly scoped. Include:

- the reason for the change;
- affected compatibility target;
- tests run and their resolved HA/Python versions;
- protocol evidence, when touching device behavior;
- safety implications of any control operation; and
- migration or documentation updates.

Do not describe fixture behavior as verified vendor behavior unless the evidence
is recorded and reviewable.

## Release verification

Before marking a Home Assistant release as supported:

1. run unit and integration tests on that exact release;
2. validate the integration with Home Assistant's validation tooling;
3. smoke-test setup, reload, unload, and update behavior;
4. verify read-only behavior first on real hardware;
5. verify each write operation separately with a safe abort path; and
6. update the support statement and changelog.

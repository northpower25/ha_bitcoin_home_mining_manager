# Development

## Prerequisites

- Python 3.13 or newer
- Git
- Home Assistant 2024.12.0 or newer for compatibility work

The Home Assistant version is a project target; record the exact version used
for each compatibility claim.

## Setup

```bash
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e '.[test]'
```

## Required checks

```bash
ruff check .
ruff format --check .
pytest
```

`python.yml` runs these checks. `validation.yml` runs HACS and hassfest.
`release.yml` is manual-only and requires a reviewed tag.

## Implementation boundaries

- Keep Home Assistant lifecycle code in the component and protocol logic in
  `adapters/`.
- Use asynchronous I/O and the Home Assistant shared aiohttp session.
- Preserve distinctions among zero, missing, unavailable, stale, and invalid.
- Catch provider errors narrowly and never include payloads or credentials in
  exceptions.
- Use stable config-entry and entity identity; add tested migrations before
  changing it.
- Add commands only after safe semantics and real-hardware behavior are
  verified.

## Tests and fixtures

The current suite covers models, capabilities, AxeOS parsing, identity
registration, internal aggregation, and basic Home Assistant config flow plus
setup/reload/unload. Coordinator recovery and core diagnostics redaction are
also tested. Reconfiguration, full error handling, cancellation, detailed
entity transitions, and real-device compatibility still need coverage before an
HA release is called verified.

Fixtures in `tests/fixtures/axeos/` are synthetic. Never describe them as
captured API responses. They contain invented values for deterministic offline
tests and are not firmware evidence.

## Documentation and pull requests

Keep code, [SPEC.md](SPEC.md), contracts, and [CHANGELOG.md](../CHANGELOG.md)
consistent. State exact Python, Home Assistant, miner, and firmware versions
for compatibility work, and identify every unverified boundary.

Keep pull requests narrow. User-visible behavior, identity changes, safety
semantics, and firmware assumptions require corresponding tests and docs.

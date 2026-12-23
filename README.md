# Bitcoin Home Mining Manager

A read-only Home Assistant custom integration for monitoring locally reachable
AxeOS-style miners through `/api/system/info`.

> **Compatibility status:** M00 is implemented and unit-tested with synthetic
> fixtures, but compatibility with specific hardware and firmware versions is
> not yet verified on a real miner. Do not interpret the fixture fields or
> version numbers as vendor evidence.

## Features

- Multi-step UI setup with independent Mempool, Home Miner, pool-account, and
  energy paths, plus a resumable guided first-time setup
- Provider-specific host/URL validation and stable duplicate checks
- Multiple independently polled config entries
- Configurable 5–300 second polling interval (30 seconds by default)
- Connectivity plus optional hashrate, power, temperature, fan, share, and
  uptime sensors
- Typed normalization, capability declarations, and privacy-preserving
  diagnostics
- English and German entity/config-flow translations
- Independent public or local Mempool providers with BTC/EUR and BTC/USD
  prices, block height, network hashrate/difficulty, and retarget estimates
- Shared response cache with bounded TTL and in-flight request deduplication
- Read-only OCEAN pool statistics using an existing Mempool provider, with
  pool hashrate in EH/s, network share, 24-hour/7-day block counts, and latest
  block height/time, plus independently configurable polling intervals
- Read-only dynamic OCEAN account and worker telemetry for explicitly
  configured accounts, with Home Assistant storage for relationships
- Conservative automatic and manual association of OCEAN workers with known
  miners when the local Stratum username uniquely matches the configured
  account; mappings remain stored when workers temporarily disappear
- No command, control, restart, pool-change, firmware, or emergency-stop
  behavior
- Read-only fixed, dynamic HA-entity, interval, and island-fixed tariff
  profiles with deterministic miner/group/site/global assignment
- Decimal-based tariff splitting, stale-aware energy integration, and
  currency-safe cost aggregation without provider API clients
- A native Bitcoin Mining sidebar panel and automatically loaded,
  configurable Lovelace card backed by one read-only versioned dashboard
  WebSocket contract, with responsive miner selection and synchronized,
  Recorder-backed analysis charts

The integration currently declares only the `axeos` firmware family. The host
must expose its data without authentication. A missing URL scheme defaults to
HTTP, and requests have a 10-second timeout.

## Requirements

- Home Assistant **2024.12.0 or newer** (minimum target, not yet a
  release-by-release compatibility guarantee)
- Python **3.13 or newer**
- Network access from Home Assistant to the miner

Specific AxeOS firmware and miner-model compatibility remains unverified.
The OCEAN worker/account adapter is limited to its documented read-only
endpoints. Account data is public by identifier, and worker entities do not
expose account or raw worker identifiers in their entity IDs. No account
credentials are accepted.

## Installation

Add this repository as a HACS custom repository, install **Bitcoin Home
Mining Manager**, and restart Home Assistant. Alternatively, copy
`custom_components/bitcoin_home_mining_manager` into the Home Assistant
`custom_components` directory. See [installation.md](docs/installation.md).

Then open **Settings > Devices & services > Add integration**, search for
**Bitcoin Home Mining Manager**, and select **Guided first-time setup** or one
of **Home Miner**, **Bitcoin network / Mempool**, **OCEAN mining pool**, and
**Electricity tariff and energy management**. Guided setup inventories
existing entries and resumes after each ordinary one-entry provider flow.
It never creates unrelated entries in the background.
Miner setup only asks for and probes the trusted local host or IP
address. Mempool setup independently validates a base URL and selected
currencies; it does not require a miner.

For the public Mempool frontend, `https://mempool.space`,
`https://mempool.space/`, and `https://mempool.space/de/` use the same API base.
Self-hosted reverse-proxy paths are preserved.

## Current entities

| Key | Type | Unit |
| --- | --- | --- |
| Miner online | binary sensor | — |
| Hashrate | sensor | H/s |
| Power | sensor | W |
| Chip / VR temperature | sensor | °C |
| Fan speed | sensor | RPM |
| Accepted / rejected shares | sensor | shares |
| Uptime | sensor | s |

Optional sensor entities are added only when the initial successful response
contains the corresponding field. No fleet or control entities are registered.

## Documentation

- [M00 specification](docs/SPEC.md)
- [M02 OCEAN implementation](docs/M02_IMPLEMENTATION.md)
- [M04 energy implementation](docs/M04_IMPLEMENTATION.md)
- [M04 energy entity contract](docs/providers/ENERGY_ENTITY_CONTRACT.md)
- [M04 test report](docs/M04_TEST_REPORT.md)
- [M03 implementation](docs/M03_IMPLEMENTATION.md)
- [M03 API contract](docs/M03_API_CONTRACT.md)
- [M03 UI specification](docs/M03_UI_SPECIFICATION.md)
- [M03 test report](docs/M03_TEST_REPORT.md)
- [Native setup flow](docs/SETUP_FLOW.md)
- [Guided setup implementation](docs/GUIDED_SETUP_IMPLEMENTATION.md)
- [Guided setup test report](docs/GUIDED_SETUP_TEST_REPORT.md)
- [Config-entry contracts](docs/CONFIG_ENTRY_CONTRACTS.md)
- [M02 OCEAN Phase-A contract report](docs/M02_PHASE_A_CONTRACT_REPORT.md)
- [M02 OCEAN API issue supplement](docs/M02_OCEAN_ISSUE_SUPPLEMENT.md)
- [OCEAN provider contract](docs/providers/OCEAN_API_CONTRACT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API contracts](docs/API_CONTRACTS.md)
- [Entity contracts](docs/ENTITY_CONTRACTS.md)
- [Testing](docs/TESTING.md)
- [Security and safety](docs/SECURITY.md)
- [Roadmap](docs/ROADMAP.md)
- [Installation](docs/installation.md)
- [Development](docs/development.md)
- [Support](docs/support.md)

## Development

```bash
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e '.[test]'
ruff check .
ruff format --check .
pytest
```

Fixtures under `tests/fixtures/axeos/` are synthetic and used only for offline
tests. They contain invented identities and values and do not establish
hardware/firmware compatibility. `tests/fixtures/mempool/` is likewise
synthetic and requires verification against the selected real Mempool instance;
no live network requests are made by tests. OCEAN fixtures under
`tests/fixtures/ocean/` are also synthetic and do not verify OCEAN worker or
account contracts.

## Safety

The integration is informational and cannot replace electrical, fire,
ventilation, firmware, or manufacturer safeguards. It must not be used as an
emergency-stop mechanism. Unknown, missing, or stale values are not converted
to permission to energize or control equipment.

## License

Licensed under the [MIT License](LICENSE).

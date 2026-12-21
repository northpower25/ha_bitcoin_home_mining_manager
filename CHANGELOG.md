# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); released versions
intend to use [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- M00 read-only Home Assistant integration with UI setup and host
  reconfiguration.
- AxeOS-style `/api/system/info` adapter with typed identity and telemetry
  normalization.
- Per-miner coordinators, stable-identity registration, optional telemetry
  sensors, connectivity binary sensor, and options for 5–300 second polling.
- Privacy-preserving diagnostics and explicit capability declarations.
- English/German translations and synthetic offline parser/model tests.
- HACS metadata and Python, validation, and manual release workflows.
- HACS-compatible local integration branding and manifest categories.
- Specification, architecture, API/entity contract, testing, security, and
  roadmap documentation.
- M01 independent Mempool provider entries for EUR/USD BTC prices, network
  height/hashrate/difficulty, and difficulty-retarget estimates.
- Shared Mempool TTL cache, in-flight request deduplication, separate
  coordinators, native sensors, diagnostics, options, and offline synthetic
  contract tests.
- M02 OCEAN pool-level provider through the selected Mempool provider, with
  public hashrate/share/history/block data, six read-only sensors, shared
  caching/lifecycle, source selection, conservative matching/correlation
  helpers, and synthetic offline tests.
- OCEAN pool-account entries now persist as `pool_account`, retain legacy
  `ocean` read compatibility, poll info/blocks/history independently, and
  coordinate unload/reload with their selected Mempool source.
- OCEAN pool polling intervals are configurable, while dormant worker mappings
  can persist through Home Assistant storage without exposing account or worker
  identifiers.
- An evidence-derived read-only OCEAN worker/account adapter now documents the
  official MDK API paths, H/s windows, BTC-to-satoshi handling, one-second
  spacing, strict errors, and privacy behavior; it remains dormant in Home
  Assistant pending reviewed lifecycle wiring.
- Added an optional isolated OCEAN Phase-A JSON contract probe with synthetic
  offline coverage and an anonymized machine-readable NO-GO report. It remains
  outside Home Assistant runtime polling and has no live CI dependency.

### Compatibility

- Home Assistant 2024.12.0 or newer is the minimum target.
- Python 3.13 or newer is the project target.
- No particular miner model or AxeOS firmware version is currently verified on
  real hardware.
- `tests/fixtures/axeos/` contains synthetic fixtures, not captured provider
  data or compatibility evidence.
- `tests/fixtures/mempool/` contains synthetic fixtures that require real
  Mempool-instance verification; M01 tests perform no live-network calls.
- OCEAN pool-level data uses documented Mempool endpoints. The worker/account
  adapter is derived from OCEAN's attributable official MDK client, but live
  API compatibility, terms, and schema stability remain unverified and its
  Home Assistant production path is disabled. OCEAN fixtures are synthetic.

### Fixed

- Split the config flow into provider selection, Miner setup, and Mempool setup
  steps with independent validation and config-entry creation.
- Mempool setup now persists the explicit `provider_type` contract, creates an
  independent config entry, and rejects only normalized endpoint duplicates.
- Mempool reconfiguration keeps stored and runtime provider identities aligned
  without changing existing miner identities.
- Normalize the public Mempool German frontend URL and add provider-specific
  polling and network metric options.
- Fixed Mempool initialization by normalizing the difficulty endpoint's
  millisecond retarget timestamp, accepting the documented text block-height
  response, and isolating optional network metrics.

### Security

- M00 performs unauthenticated GET requests only and exposes no command
  entities, services, or control paths.
- OCEAN M02 collects no account credentials, exposes no worker entities or
  command path, and reuses the existing Mempool HTTP/cache implementation.
  The dormant worker adapter accepts no credentials and excludes account IDs,
  raw responses, and upstream details from diagnostics and errors.
- Configured hosts, raw API payloads, pool data, credentials, and raw
  serial/MAC data are excluded from diagnostics.

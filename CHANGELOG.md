# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); released versions
intend to use [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- M03 read-only Lit mining dashboard and Lovelace card, with English/German
  views, coordinator-backed WebSocket snapshots, conservative unknown-state
  handling, bounded accessible charts, card editor, and two versioned shipped
  frontend artifacts. No provider or device HTTP requests are made by the UI.
  Lovelace detail views validate snapshot-backed miner/pool selections, the
  sidebar includes diagnostics, and optional history charts remain unavailable
  until a Recorder entity allow-list is part of the backend contract.
- M03 adds panel miner/range selection, 1h/4h/24h/7d/all Recorder windows,
  synchronized hashrate and temperature/hardware chart interactions,
  gap-preserving downsampling, timestamp-compatible calculated efficiency
  history, current warning display, and explicit read-only event/control empty
  states without inventing provider history or control capabilities.
- A native guided first-time setup that inventories and reuses independent
  provider entries, resolves module dependencies, collects all validated form
  data in one flow, and creates the independent entries only after final
  confirmation.
- Explicit worker-assignment confirmation and additional-miner actions without
  private config-entry registry writes or a monolithic setup entry.
- Documented native provider-flow state, independent config-entry identities,
  and the Home Assistant 2024.12 one-entry-per-flow boundary.
- Provider-specific energy reconfiguration and shared setup/options validation
  for source values, availability, fallback prices, data age, and assignments.
- English and German validation parity for setup and options flows.
- M04 read-only energy provider entries with fixed/dynamic/interval/island
  tariff profiles, deterministic scoped assignments, HA entity listeners,
  Decimal accounting, aggregation, sensors, diagnostics, translations, and
  offline contract tests.
- Bounded asynchronous private-network miner discovery with validated results,
  configured-device labeling, and manual fallback.
- Diagnostic miner pool entities and persistent miner/worker relationship
  entities on both device sides.
- OCEAN account validation, complete-flow worker review, and conflict-aware
  automatic worker assignments.
- Setup-flow reference, acceptance, migration, and manual visual-review
  documentation.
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
- The read-only OCEAN worker/account adapter now supports the live-confirmed
  account and worker H/s windows with one-second spacing, strict errors, and
  privacy behavior. Explicitly configured wallets use one deduplicated
  60-second coordinator and expose only confirmed read-only entities.
- The optional OCEAN JSON contract probe now accepts errorless 200 envelopes,
  reports dynamic windows and timestamps, and separates schema, field,
  terms, and production decisions. It has no live CI dependency.
- AxeOS snapshots now retain available primary/secondary Stratum configuration.
  Exact, OCEAN-account-scoped matches automatically create worker mappings;
  operators can override mappings from pool-account options while historical
  automatic mappings become stale instead of being deleted.
- Config-entry version 2 migration normalizes legacy provider types without
  changing existing entry, device, or entity identities.
- Mempool fee, mempool-size, reward-statistics, and latest-miner entities,
  including EH/s and percentage display scaling with bounded precision.
- OCEAN account and worker hashrates now display as GH/s with bounded
  precision, while pool hashrate remains EH/s.
- The M03 dashboard now renders Recorder history as visible SVG paths, follows
  Home Assistant entity units and precision, opens entity More info dialogs,
  and keeps the Home Assistant navigation menu available on companion devices.
- M03 Recorder history now uses Home Assistant's native `history-graph` cards
  instead of custom SVG rendering, and dashboard sections use horizontal tab
  navigation. Its versioned frontend URLs were bumped to avoid stale cached
  panel assets.
- Additional read-only NerdQAxe-style AxeOS telemetry for hashrate windows,
  electrical values, dual fans, difficulty counters, firmware diagnostics,
  WiFi, Stratum connection, and fallback-pool state.
- Site/group energy assignments and partial, explicitly measured energy cost
  intervals no longer remain unavailable solely because a full period has
  not elapsed.

### Compatibility

- Home Assistant 2024.12.0 or newer is the minimum target.
- Python 3.13 or newer is the project target.
- No particular miner model or AxeOS firmware version is currently verified on
  real hardware.
- `tests/fixtures/axeos/` contains synthetic fixtures, not captured provider
  data or compatibility evidence.
- `tests/fixtures/mempool/` contains synthetic fixtures that require real
  Mempool-instance verification; M01 tests perform no live-network calls.
- OCEAN pool-level data uses documented Mempool endpoints. Account and worker
  hashrate fields have live shape evidence documented by the Phase-B issue;
  terms review and production activation remain separately blocked. OCEAN
  fixtures and tests are synthetic and do not verify a particular live account.

### Fixed

- Dashboard chart cards retain their native Home Assistant instances during
  live state updates to avoid repeated rendering and visible flicker. The Miner
  section now uses selectable compact miner tiles, shows focused charts before
  detail values, and retains entity-native units and more-info actions.
- Dashboard values and charts now follow Home Assistant entity units and
  formatting, scale raw H/s values into readable hash-rate units, preserve
  visible Recorder lines, open entity more-info dialogs from values, and keep
  mining history above its measurements. The panel also exposes a mobile
  navigation menu button for the Home Assistant Companion App.
- Guided initial setup now defaults to the guided path and retains the active
  step while collecting entries, so Miner, pool-account, worker, and energy
  setup advance in order instead of returning to Miner.
- Miner discovery now suggests the private /24 used by the Home Assistant
  host's local route, and the guided initial setup selects all five integration
  components by default.
- Validated OCEAN account and worker observations from miner firmware prefill
  the corresponding pool and worker setup fields when unambiguous.
- Miner hashrates are displayed in GH/s while uptime retains Home Assistant's
  native duration semantics for frontend-friendly formatting.
- Read-only energy entities now expose conservative current power, retained
  energy, and tariff-covered daily/monthly fleet cost values without inventing
  missing samples or aggregating mixed currencies.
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
- Miner telemetry remains available with a recent validated snapshot during a
  brief outage instead of immediately marking every sensor unavailable.

### Security

- M00 performs unauthenticated GET requests only and exposes no command
  entities, services, or control paths.
- OCEAN M02 collects no account credentials or command path. Account and worker
  unique IDs are hashed, and diagnostics exclude account IDs, worker IDs, raw
  responses, and upstream details.
- Configured hosts, raw API payloads, pool data, credentials, and raw
  serial/MAC data are excluded from diagnostics.

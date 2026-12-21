# M02 OCEAN implementation

M02 adds one OCEAN pool-level Home Assistant entry backed by an existing
Mempool config entry. Pool detail, 3-day summary, weekly history, and recent
blocks reuse the Mempool provider's bounded asynchronous cached GET path.

The release intentionally excludes OCEAN worker/account access. That public
contract was not verified by official documentation and is marked
`CONTRACT_UNVERIFIED` / `UNSUPPORTED`. Models and pure mapping/correlation
services are available for future development, but no worker endpoint or HA
entity is active.

## Implemented

- Immutable pool, history, block, account, worker, mapping, and correlation
  models.
- Separate pool and worker provider ABCs with uniform typed errors.
- Public Mempool REST parser for OCEAN pool statistics, weekly H/s history,
  UTC times, and reward satoshis.
- Independent 900-second info, 300-second blocks, and 3600-second history
  coordinators; shared Mempool lifecycle; and six stable pool-level sensors.
- Deterministic manual/exact worker matching, Home Assistant `Store`-backed
  mapping persistence, stale/ambiguous mapping states, and conservative
  multi-observation correlation that deduplicates repeated samples.
- Config flow source selection, options, diagnostics, unload behavior, and
  English/German translations.
- Independent options for pool info, recent blocks, and weekly history polling
  intervals.
- Synthetic offline fixtures and parser/provider/worker/matching/correlation/HA
  lifecycle tests.

## Verification limits

The fixtures are synthetic. This milestone does not claim live Mempool capture,
real OCEAN account or worker compatibility, control behavior, or hardware
compatibility.

Persisted mappings are intentionally dormant while the OCEAN worker/account
contract remains unsupported. The persistence layer stores opaque identifiers
only; diagnostics export aggregate status counts, not account or worker IDs.

See [OCEAN_API_CONTRACT.md](providers/OCEAN_API_CONTRACT.md).

The source-code analysis, gap analysis, proposed HA entities, offline test plan,
and paste-ready addition for issue #11 are documented in
[M02 OCEAN API issue supplement](M02_OCEAN_ISSUE_SUPPLEMENT.md). It does not
enable OCEAN worker/account requests or change the current contract status.

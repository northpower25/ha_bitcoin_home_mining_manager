# M02 OCEAN implementation

M02 adds one OCEAN pool-level Home Assistant entry backed by an existing
Mempool config entry. Pool detail, 3-day summary, weekly history, and recent
blocks reuse the Mempool provider's bounded asynchronous cached GET path.

The release implements a strict read-only OCEAN worker/account provider and
wires only explicitly configured wallets into one deduplicated Home Assistant
coordinator. The provider uses the shared `aiohttp` session and polls account
and worker hashrate without write or credential behavior. Production activation
remains separately blocked; Home Assistant entities cover only live-confirmed
hashrate/count fields.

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
- Evidence-derived OCEAN account and worker parsing, path encoding,
  timeout/rate-limit/error classification, and privacy tests. Amount fields are
  intentionally not converted because the live report did not independently
  confirm their unit.
- Seven dynamic account/worker hashrate windows, exact opaque worker keys,
  60-second polling with bounded backoff, and account-level HA entities.
- Account IDs and worker IDs remain absent from entity unique IDs and
  diagnostics; `unpaid` and other amount units are not exposed.

## Verification limits

The fixtures are synthetic. This milestone does not claim live Mempool or OCEAN
capture, real OCEAN account or worker compatibility, API schema stability,
control behavior, or hardware compatibility.

Persisted mappings remain independent from entity creation. The persistence
layer stores opaque identifiers only; diagnostics export aggregate status
counts, not account or worker IDs.

See [OCEAN_API_CONTRACT.md](providers/OCEAN_API_CONTRACT.md).
The endpoint/entity review and the external-client comparison are recorded in
[M02_PHASE_A_CONTRACT_REPORT.md](M02_PHASE_A_CONTRACT_REPORT.md).

The source-code analysis, gap analysis, proposed HA entities, offline test plan,
and paste-ready addition for issue #11 are documented in
[M02 OCEAN API issue supplement](M02_OCEAN_ISSUE_SUPPLEMENT.md). Its historical
NO-GO status for the unverified Phase-B path is superseded by the live shape
evidence recorded in issue #19, while production activation remains separately
blocked.

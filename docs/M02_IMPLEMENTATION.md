# M02 OCEAN implementation

M02 adds one OCEAN pool-level Home Assistant entry backed by an existing
Mempool config entry. Pool detail, 3-day summary, weekly history, and recent
blocks reuse the Mempool provider's bounded asynchronous cached GET path.

The release implements a strict read-only OCEAN worker/account adapter from
attributable official MDK evidence, but does not wire it into Home Assistant.
This preserves explicit review and future account-storage/lifecycle design as
the production enablement gate. Models and pure mapping/correlation services
remain dormant, and no worker endpoint or HA entity is polled automatically.
Phase A now also provides an optional isolated probe and an anonymized
machine-readable report, with a current NO-GO decision for Phase B.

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
- Evidence-derived OCEAN account and worker parsing, path encoding, balance
  conversion, timeout/rate-limit/error classification, and privacy tests.

## Verification limits

The fixtures are synthetic. This milestone does not claim live Mempool or OCEAN
capture, real OCEAN account or worker compatibility, API schema stability,
control behavior, or hardware compatibility.

Persisted mappings are intentionally dormant while the OCEAN worker/account
adapter remains unwired. The persistence layer stores opaque identifiers only;
diagnostics export aggregate status counts, not account or worker IDs.

See [OCEAN_API_CONTRACT.md](providers/OCEAN_API_CONTRACT.md).
The endpoint/entity review and the external-client comparison are recorded in
[M02_PHASE_A_CONTRACT_REPORT.md](M02_PHASE_A_CONTRACT_REPORT.md).

The source-code analysis, gap analysis, proposed HA entities, offline test plan,
and paste-ready addition for issue #11 are documented in
[M02 OCEAN API issue supplement](M02_OCEAN_ISSUE_SUPPLEMENT.md). It does not
enable Home Assistant worker/account polling; its earlier status is superseded
by the current provider contract.

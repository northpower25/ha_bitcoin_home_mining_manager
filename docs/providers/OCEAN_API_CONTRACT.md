# OCEAN API contract (M02)

## Scope and status

Pool-level OCEAN data remains backed by the **documented Mempool REST** pool
endpoints. OCEAN worker/account reads are based on OCEAN's attributable
first-party MDK worker at commit `e0a4f7fc8efc35a0d00cdf77a524ee30`. The
adapter is wired only to an explicitly configured OCEAN account. The entry
stores that read-only identifier and creates one 60-second account/worker
coordinator. Pool-only legacy entries do not poll account endpoints.

The implementation adds no write, control, mining-configuration, payout-change,
or credential behavior. All calls are read-only `GET` requests.

## Evidence

The following first-party repository sources establish the implemented
contract:

- [MDK worker README](https://github.com/OCEAN-xyz/mdk-wrk-minerpool-ocean/blob/e0a4f7fc8efc35a0d00cdf77a524ee30cb226071/README.md)
  declares `https://api.ocean.xyz`, unauthenticated Ocean reads, the 1,000 ms
  rate limit, and the telemetry channels.
- [`src/lib/ocean.minerpool.api.js`](https://github.com/OCEAN-xyz/mdk-wrk-minerpool-ocean/blob/e0a4f7fc8efc35a0d00cdf77a524ee30cb226071/src/lib/ocean.minerpool.api.js)
  defines paths, `GET`, path parameters, response-envelope handling, and
  one-second request spacing.
- [`src/lib/utils.js`](https://github.com/OCEAN-xyz/mdk-wrk-minerpool-ocean/blob/e0a4f7fc8efc35a0d00cdf77a524ee30cb226071/src/lib/utils.js)
  defines worker-object parsing, hashrate window selection, the online
  heuristic, and BTC decimal-string handling.
- [`src/client.js`](https://github.com/OCEAN-xyz/mdk-wrk-minerpool-ocean/blob/e0a4f7fc8efc35a0d00cdf77a524ee30cb226071/src/client.js)
  maps statsnap `unpaid`, next-block earnings, account hashrate, and worker
  identifiers to the exposed telemetry.

These are attributable official implementation sources, not a published API
specification or a captured live response. The live OCEAN host could not be
reached from the validation environment. Exact live compatibility remains
unverified.

Phase A additionally compared `johnny9/ocean-xyz-account` at commit
`8d782fc5d13f31ee8ed0645aa3eeaa6efbe5f0cd`. That client only defines a
third-party CSV earnings `POST /data/csv/{account}/earnings`; it does not confirm
the JSON account/worker endpoints. No code was copied because the repository
did not provide a verifiable license file, and the CSV contract is outside this
adapter. See the current [Phase-A report](../M02_PHASE_A_CONTRACT_REPORT.md).

## Read-only worker/account requests

| Purpose | Request | Parameters | Authentication |
| --- | --- | --- | --- |
| Account hashrate | `GET /v1/user_hashrate/{username}` | OCEAN username as one URL-encoded path segment | None |
| Account stats | `GET /v1/statsnap/{username}` | OCEAN username as one URL-encoded path segment | None |
| Workers | `GET /v1/user_hashrate_full/{username}` | OCEAN username as one URL-encoded path segment | None |

The base is `https://api.ocean.xyz`. Query parameters, request bodies, and
credentials are not used. The MDK worker's DATUM endpoints and
`DATUM_USER`/`DATUM_PASSWORD` are unrelated to these OCEAN calls and are not
supported by this integration.

Successful live responses use an object with `result`; `error` may be absent on
HTTP 200. A present non-null API error or missing/non-object `result` is a
protocol error. Raw responses and error details are not retained or logged.

## Response fields and semantics

### Account hashrate

The live result confirmed windows of 60, 300, 600, 1,800, 3,600, 43,200, and
86,400 seconds, plus `active_worker_count`. The parser derives each window from
the field's actual seconds suffix and does not reinterpret failure as zero.
Missing hashrate remains unavailable. Malformed negative, Boolean, or
non-finite values fail the update.

`active_worker_count` is a non-negative integer when present. It is not a list
of worker identities. A total worker count is deliberately unavailable unless a
worker response is separately obtained.

### Workers

The worker result contains Unix-second `snap_ts` and a `workers` object. Each
object key is the opaque worker ID. It is preserved exactly and never treated as
a local miner ID, normalized, or split at a dot. OCEAN's official client treats
the first array item for each key as the worker record, and only exact IDs are
used by the integration's conservative matching layer.

Each worker hashrate field is normalized to H/s:

| Field | Aggregation window |
| --- | --- |
| `hashrate_60s` | 60 seconds |
| `hashrate_300s` | 300 seconds |
| `hashrate_600s` | 600 seconds |
| `hashrate_1800s` | 1,800 seconds |
| `hashrate_3600s` | 3,600 seconds |
| `hashrate_43200s` | 43,200 seconds |
| `hashrate_86400s` | 86,400 seconds |

The implementation stores every observed confirmed window. OCEAN's official
client derives online state from `hashrate_600s > 0`; that is labeled as
inferred activity, not as a documented worker connection state, and Phase B
does not expose it as an entity. Missing activity input is `unknown`, not
inactive.

The sample identifiers in the first-party repository are mocks and do not
establish a live naming convention or ID-stability guarantee.

### Balance, payouts, and estimates

The live probe observed `statsnap.unpaid` as a decimal string, but format alone
does not independently establish its amount unit. Phase B therefore does not
request `statsnap` in the runtime provider and never exposes or converts
`unpaid`.

`estimated_total_earn_next_block` is an estimate, not a balance or paid amount,
and is not stored as `unpaid_sats`. Payout address, paid-to-date amount, and
transaction history are not exposed by the supported account contract. The
adapter therefore reports `payout_address` and `paid_sats` as unavailable.
Future payout/history support requires separate evidence for the `earnpay`
schema and request range semantics.

## Transport policy

- Home Assistant's shared asynchronous `aiohttp` session is reused.
- Requests have the project's 10-second total timeout.
- Requests are not retried.
- Calls are serialized with at least 1,000 ms between starts, matching the
  first-party client's default.
- HTTP 429 becomes a rate-limit error.
- HTTP 401, 403, 404, and 410 become unsupported-contract errors.
- Other HTTP and transport failures become connection errors.
- Timeout and cancellation remain distinct; cancellation is not swallowed.
- The provider closes no shared session. Account IDs, raw responses, and
  upstream error details are excluded from diagnostics and error messages.
  The coordinator backs off from its 60-second base interval after provider
  errors, up to 3,600 seconds, and resets after recovery. It preserves stale data
  while Home Assistant marks coordinator-backed entities unavailable.

This is intentionally more conservative than the first-party client's
three-attempt default and its 30-second timeout.

## Rate limits, terms, and stability

The official MDK client states that OCEAN rate-limits its API and defaults to
1,000 ms between calls. It does not establish a burst limit, enforcement scope,
or quota.

No OCEAN API-specific SLA, compatibility guarantee, deprecation policy, or
schema-stability policy was available as attributable evidence in the
validation environment. OCEAN's general terms were also not reachable there.
Accordingly, the adapter treats malformed/new schemas as errors and has no
optimistic fallback. Phase-B field implementation is allowed by the live shape
evidence in issue #19, but product activation remains blocked pending final
terms review and acceptance.

An optional probe outside the runtime writes a privacy-preserving JSON report.
Its checked-in synthetic result is
[`M02_OCEAN_CONTRACT_REPORT.json`](../reports/M02_OCEAN_CONTRACT_REPORT.json).
The report now carries separate schema compatibility, data-field release,
terms, and production decisions. Product activation stays blocked independently
of the implemented Phase-B field path.

## Pool-level Mempool endpoints

OCEAN pool statistics continue to use the selected Mempool provider:

```text
GET /api/v1/mining/pools/3d
GET /api/v1/mining/pool/ocean
GET /api/v1/mining/pool/ocean/hashrate
GET /api/v1/mining/pool/ocean/blocks
```

These share Mempool's 10-second timeout, 15-second TTL cache, in-flight
deduplication, and typed errors. OCEAN pool info, recent blocks, and weekly
history are polled independently. All Mempool-derived values remain subject to
the separate Mempool contract.

The Home Assistant pool hashrate sensor converts the internal H/s measurement
to EH/s for display. The six pool sensors are hashrate, network share, blocks
in 24 hours, blocks in 7 days, latest block height, and latest block time.

## Fixtures and verification

Files in `tests/fixtures/ocean/` are **synthetic fixtures**. The account and
worker fixtures in this contract are derived from the official MDK response
access patterns above; they are anonymized examples and are not claimed to be
captured API traffic. Offline tests prove parsing, unit conversion, path
encoding, redaction, throttling/error classification, and conservative unknown
handling only. They do not establish live OCEAN compatibility.

Persisted worker mappings contain only opaque identifiers and remain
independent from polling. Existing Home Assistant storage, setup, reload,
diagnostics-redaction, and unload tests cover the lifecycle boundary. Explicit
account entries create account and worker entities; legacy pool-only entries do
not.

The commit-fixed DeepSea source analysis, API matrix, provenance classification,
gap analysis, architecture/entity proposal, test plan, and paste-ready issue
addition are recorded as historical analysis in the
[M02 OCEAN API issue supplement](../M02_OCEAN_ISSUE_SUPPLEMENT.md). Its earlier
unsupported status is superseded by this contract; neither source-code analysis
nor the adapter establishes a live API guarantee.

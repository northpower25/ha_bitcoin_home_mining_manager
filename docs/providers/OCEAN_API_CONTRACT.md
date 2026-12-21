# OCEAN pool contract (M02)

## Status

Pool-level data is implemented as read-only use of **documented Mempool REST**
resources. It is **not** an OCEAN-operated API contract. The OCEAN
worker/account API is `CONTRACT_UNVERIFIED` / `UNSUPPORTED`; no account
endpoint, credential, scraper, parser, or production call is implemented.

## Documented public endpoints

OCEAN pool statistics are obtained by reusing the selected Mempool provider:

```text
GET /api/v1/mining/pools/3d
GET /api/v1/mining/pool/ocean
GET /api/v1/mining/pool/ocean/hashrate
GET /api/v1/mining/pool/ocean/blocks
```

These are read-only and share Mempool's 10-second timeout, 15-second TTL cache,
in-flight deduplication, and typed errors. OCEAN does not create a second HTTP
client or close the shared Mempool provider.

Known fields are normalized to H/s, percent, Unix-second UTC times, block
counts, block heights, and reward satoshis. History points are weekly (`7d`)
averages as documented by Mempool. Missing optional fields remain unavailable;
unknown fields are ignored; malformed known fields fail the update.

Pool info, recent blocks, and weekly history are polled independently at 900,
300, and 3600 seconds. The config entry is persisted as `pool_account`; older
entries with `provider_type: ocean` remain readable.

The Home Assistant pool hashrate sensor converts the internal H/s measurement
to EH/s for display. The six pool sensors are hashrate, network share, blocks
in 24 hours, blocks in 7 days, latest block height, and latest block time.

All files under `tests/fixtures/ocean/` are **synthetic fixtures**, not captured
Mempool or OCEAN responses. Tests are offline and do not verify a live OCEAN
account or real pool behavior.

## Unsupported worker contract

`OceanWorkerProvider` is an explicit refusal boundary. Account and worker
methods raise `MiningPoolUnsupportedError`. Worker identity models, mappings,
and conservative pure matching/correlation helpers exist for later evidence,
but they do not issue requests or create Home Assistant worker entities.

### Discovery record

The supplied OCEAN stats-page reference was treated as an investigation lead,
not as API evidence. No official endpoint contract could be established in the
repository or validation environment: endpoint, authentication, parameters,
response fields, worker ID, units, aggregation windows, limits, and terms of
use remain unverified. Network access to the supplied OCEAN host was blocked in
the validation environment, so no page traffic or response was captured.

Until attributable evidence covers every item above, the contract remains
`CONTRACT_UNVERIFIED` / `UNSUPPORTED`. The remaining discovery and verification
work is tracked in [issue #13](https://github.com/northpower25/ha_bitcoin_home_mining_manager/issues/13);
enabling worker calls before that work is complete is explicitly out of scope.

The commit-fixed DeepSea source analysis, API matrix, provenance classification,
gap analysis, architecture/entity proposal, test plan, and paste-ready issue
addition are recorded in
[M02 OCEAN API issue supplement](../M02_OCEAN_ISSUE_SUPPLEMENT.md). Source-code
evidence there is not a live API guarantee and does not change the unsupported
production status.

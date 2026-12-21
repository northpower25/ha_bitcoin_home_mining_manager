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

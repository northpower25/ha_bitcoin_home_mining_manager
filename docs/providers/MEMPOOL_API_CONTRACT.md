# Mempool provider API contract

M01 uses an absolute public or local HTTP(S) base URL. Credentials, URL query
strings, and fragments are rejected. Identity is the SHA-256-derived suffix of
the normalized URL, so trailing slashes and hostname case do not create a new
provider instance.

## Read-only endpoints

| Endpoint | Required response contract |
| --- | --- |
| `/api/v1/prices` | Object containing selected `EUR` and/or `USD` finite prices and optional Unix `time`. |
| `/api/v1/difficulty-adjustment` | Object with `difficultyChange` and `remainingBlocks`; `progressPercent` and the millisecond Unix `estimatedRetargetDate` are optional. |
| `/api/blocks/tip/height` | Non-negative integer block height returned as a `text/plain` response. |
| `/api/v1/mining/hashrate/3d` | Object; finite `currentHashrate` in H/s and `currentDifficulty` are optional. |
| `/api/v1/fees/precise` | Optional fee-rate object; on unsupported instances, `/api/v1/fees/recommended` is used as the whole-number fallback. |
| `/api/mempool` | Optional `count` and `vsize` totals for the current mempool. |
| `/api/v1/mining/reward-stats/144` | Optional total reward, total fee, and transaction count for 144 blocks; values are normalized to BTC/sats. |
| `/api/blocks/tip/hash` and `/api/v1/block/{hash}` | Optional latest-tip hash followed by block extras; only the pool name is retained. |

The network hashrate/difficulty endpoint is used only for these explicitly
named, known fields; M01 does not infer pool data or other undocumented shapes.
All parsing is immutable and retains `None`/failure semantics rather than
fabricating zero. The optional payloads do not block the core height/hashrate
snapshot when their endpoints are unavailable. A failure or unsupported response for a network
metric does not prevent price entities from loading. A transient failure of the
required price endpoint signals `ConfigEntryNotReady`; deterministic malformed
responses leave the affected coordinator unavailable without an initialization
retry loop.

Provider requests have a 10-second timeout. The three coordinators share one
15-second cache and one in-flight request registry; polling itself is separated
into prices (60s), network (120s), and difficulty (300s). Rate limiting (429)
and provider failures mark the affected coordinator unavailable. Requests are
not retried inside the provider.

Fixtures in `tests/fixtures/mempool/` are explicitly **synthetic fixtures**.
They document the implemented parser expectations and require real-API and
real-instance verification. M01 tests never use a live network.

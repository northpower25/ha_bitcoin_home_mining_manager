# Mempool provider API contract

M01 uses an absolute public or local HTTP(S) base URL. Credentials, URL query
strings, and fragments are rejected. Identity is the SHA-256-derived suffix of
the normalized URL, so trailing slashes and hostname case do not create a new
provider instance.

## Read-only endpoints

| Endpoint | Required response contract |
| --- | --- |
| `/api/v1/prices` | Object containing selected `EUR` and/or `USD` finite prices and optional Unix `time`. |
| `/api/v1/difficulty-adjustment` | Object with `difficultyChange`, `progressPercent`, `remainingBlocks`, and Unix `estimatedRetargetDate`. |
| `/api/blocks/tip/height` | Non-negative integer block height. |
| `/api/v1/mining/hashrate/3d` | Object with finite `currentHashrate` in H/s and `currentDifficulty`. |

The network hashrate/difficulty endpoint is used only for these explicitly
named, known fields; M01 does not infer pool data or other undocumented shapes.
All parsing is immutable and retains `None`/failure semantics rather than
fabricating zero.

Provider requests have a 10-second timeout. The three coordinators share one
15-second cache and one in-flight request registry; polling itself is separated
into prices (60s), network (120s), and difficulty (300s). Rate limiting (429)
and provider failures mark the affected coordinator unavailable. Requests are
not retried inside the provider.

Fixtures in `tests/fixtures/mempool/` are explicitly **synthetic fixtures**.
They document the implemented parser expectations and require real-API and
real-instance verification. M01 tests never use a live network.

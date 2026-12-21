# M01 implementation

M01 adds an independent Mempool provider entry type while retaining `miner` as
the default for all existing M00 config entries. Config flows persist the
explicit `provider_type` contract (`miner` or `mempool`); legacy entries using
no type or the earlier `entry_type` key continue to resolve as miners. The
provider can use a public or local endpoint and is not coupled to the number or
availability of miners.

The original Mempool path used the generic persisted key `entry_type`, while
the required provider contract was `provider_type`. The corrected flow now
creates a separate entry for the validated normalized URL, stores
`provider_type`, and uses the URL-derived `mempool-…` identifier independently
of miner identities. Exact normalized duplicates are rejected. Reconfiguring
to another URL updates that provider identity consistently; existing M00 miner
IDs and device identities are not changed.

The provider exposes typed immutable price, network, and difficulty snapshots.
Price requests can supply EUR and USD from one `/api/v1/prices` fetch. Three
Home Assistant coordinators use separate polling cycles and share a bounded
TTL/in-flight cache. URL secrets are rejected and diagnostics export no base
URL or raw payload.

Setup, unload, and setup-failure cleanup cancel in-flight requests and
coordinator work. Options persist selected currencies. All provider entities
use `bitcoin_home_mining_manager:{provider_instance_id}:{metric_key}` unique
IDs.

No command path exists. Mempool fixtures are synthetic and require real API
verification; this implementation does not establish end-to-end compatibility
with a particular hosted or local Mempool release.

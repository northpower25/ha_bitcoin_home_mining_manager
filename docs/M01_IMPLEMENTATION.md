# M01 implementation

M01 adds an independent Mempool provider entry type while retaining `miner` as
the default for all existing M00 config entries. Config flows persist the
explicit `provider_type` contract (`miner` or `mempool`); legacy entries using
no type or the earlier `entry_type` key continue to resolve as miners. The
provider can use a public or local endpoint and is not coupled to the number or
availability of miners.

The root cause was in `config_flow.py`: `async_step_user()` rendered miner and
Mempool fields together and handled Mempool after miner-oriented setup logic.
The corrected `async_step_user()` only selects a provider, then delegates to
`async_step_miner()` or `async_step_mempool()`. Each step owns its schema,
validation, provider identity, and entry creation path. The Mempool path writes
the explicit `provider_type = "mempool"` contract and never probes an AxeOS
device.

The Mempool entry uses a normalized-URL-derived `mempool-…` identifier
independently of miner identities. Exact normalized duplicates are rejected.
For the public `mempool.space` frontend, known German language URLs normalize
to the API base; paths on other hosts remain intact for reverse-proxy setups.
Reconfiguring a Mempool entry keeps its provider identity while changing its
data source. Existing M00 miner IDs and entity IDs are unchanged.

The provider exposes typed immutable price, network, and difficulty snapshots.
Price requests can supply EUR and USD from one `/api/v1/prices` fetch. Three
Home Assistant coordinators use separate polling cycles and share a bounded
TTL/in-flight cache. URL secrets are rejected and diagnostics export no base
URL or raw payload.

Setup, reload, unload, and setup-failure cleanup are config-entry scoped and
cancel in-flight requests and coordinator work. Miner options contain only
miner polling configuration. Mempool options contain selected currencies,
three independent polling intervals, and an option to hide network/retarget
entities. All provider entities use
`bitcoin_home_mining_manager:{provider_instance_id}:{metric_key}` unique IDs.

No command path exists. Mempool fixtures are synthetic and require real API
verification; this implementation does not establish end-to-end compatibility
with a particular hosted or local Mempool release.

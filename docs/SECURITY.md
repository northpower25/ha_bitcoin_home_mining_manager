# Security and safety

M02 OCEAN configuration stores only the identifier of an existing Mempool
config entry. It does not collect OCEAN account or worker credentials. Worker
API calls are explicitly unsupported, diagnostics do not export mappings or raw
pool payloads, and correlation never authorizes control. and safety

## Supported trust boundary

M00 trusts a user-supplied local endpoint sufficiently to probe
`/api/system/info`. It performs unauthenticated GET requests only. Hosts with
embedded `@` credentials are rejected, but general network isolation, TLS
certificate policy, SSRF-safe subnet restrictions, and authentication are not
implemented. Configure only a host you control on a trusted network.

Mempool base URLs must be absolute HTTP(S) values without embedded
credentials, query strings, or fragments. Public and private network policy is
user-controlled; DNS rebinding and SSRF restrictions are not implemented.
Mempool requests remain GET-only and bounded by a 10-second timeout.

The adapter intentionally has no methods for restart, mining pause, pool
change, frequency/voltage changes, or firmware update. Capability declarations
must not be interpreted as permission to add commands.

## Secrets and diagnostics

Diagnostics are allow-listed and omit:

- configured host/IP and provider base URL;
- raw serial/MAC values, pool URL, wallet, and credentials;
- raw provider payloads and response bodies.

The stable `miner_id` is hash-derived. Tests, docs, and fixtures must not contain
real credentials, private hosts, or captured device dumps. Sanitized reports
are still the responsibility of reporters.

## Input validation

The integration validates firmware identity, finite numeric telemetry, required
identity fields, and polling range. It rejects invalid JSON, non-object JSON,
boolean/non-finite measurements, empty hosts, duplicate stable identities, and
identity changes during reconfiguration.

Unknown, missing, stale, and invalid values are not treated as zero or as an
optimistic command authorization. Polling uses a ten-second request timeout and
a configured interval of 5–300 seconds.

## Physical safety

Mining hardware presents electrical, fire, burn, ventilation, and fan-failure
risks. This integration is read-only, has no emergency-stop semantics, and must
not replace manufacturer controls, branch protection, cooling, monitoring, or
an independent shutdown path. Stop affected equipment through its documented
local mechanism if a physical hazard is suspected.

## Reporting

Report vulnerabilities privately when possible. Include exact affected version
and a minimal reproduction, but do not include credentials or private network
details. Public issue reports should use sanitized diagnostics.

# Support and limitations

## Implemented but not generally verified

M00 supports an AxeOS-style read-only endpoint, but no exact miner model or
firmware release has been verified on real hardware. The synthetic fixtures
under `tests/fixtures/axeos/` do not prove compatibility.

## Before reporting an issue

Record:

- exact Home Assistant, integration, and Python versions;
- installation method;
- miner manufacturer/model and firmware version;
- whether setup, polling, reconfiguration, reload, or unload failed;
- sanitized timestamps and traceback; and
- whether the endpoint is reached directly or through a proxy.

Do not publish raw API payloads, hosts, IPs, pool URLs, wallets, credentials,
serials, MAC addresses, or packet captures without a complete privacy review.
The built-in diagnostics are allow-listed, but reporters remain responsible for
redaction.

## Known limitations

- Unauthenticated `/api/system/info` only.
- No authentication, discovery, TLS policy configuration, command, service,
  repair, or fleet entity.
- Source hashrate is assumed to be GH/s before conversion to H/s.
- Optional entities are selected from the first snapshot and are not added
  dynamically later.
- Host-derived identities cannot safely follow a host change.
- Home Assistant config-flow/lifecycle tests are present but incomplete:
  reconfiguration, cancellation, setup cleanup, and detailed entity
  transitions still need coverage. Basic coordinator recovery and diagnostics
  redaction are covered.
- Exact compatibility with hardware and firmware is unverified.

## Physical safety

If there is smoke, overheating, electrical damage, or another hardware hazard,
stop the equipment with its documented local mechanism. This integration is
not an emergency-stop or protection system and cannot guarantee uptime,
profitability, electrical safety, or cooling.

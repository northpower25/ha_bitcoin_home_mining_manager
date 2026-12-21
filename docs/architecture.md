# Architecture

## Project state

M00 establishes repository contracts only. No integration behavior exists yet,
and this document describes intended boundaries rather than implemented
components.

## Proposed Home Assistant structure

The eventual custom component should use one integration domain and separate
concerns as follows:

| Area | Responsibility |
| --- | --- |
| Config flow | Collect connection and discovery settings, validate them safely, and handle reauthentication or reconfiguration. |
| Coordinator | Own polling, availability, timeouts, cancellation, and normalized runtime data. |
| Client | Implement one explicitly verified vendor protocol; normalize vendor exceptions without exposing secrets. |
| Entity platforms | Expose read-only state by default. Add controls only after command semantics and failure behavior are verified. |
| Services | Represent only user-requested, validated actions; avoid silently inventing device semantics. |
| Diagnostics | Provide redacted data useful for troubleshooting. |
| Repairs/issues | Explain actionable authentication, connectivity, and compatibility failures. |

This is a target layout, not a claim that the corresponding files currently
exist.

## Design rules

1. Use asynchronous Home Assistant APIs and avoid blocking network or file
   operations in the event loop.
2. Keep network timeout and retry behavior bounded. A failed update must not
   cause unbounded requests or unsafe retries.
3. Normalize data at the client/coordinator boundary so platforms consume
   stable, typed models.
4. Treat unknown, stale, missing, or contradictory state as unavailable. Never
   turn an unknown state into an optimistic control action.
5. Make writes explicit. Restarts, shutdowns, fan limits, power limits, and
   similar operations require conservative semantics and regression tests.
6. Redact passwords, tokens, cookies, host credentials, and other sensitive
   device data from logs and diagnostics.
7. Do not depend on undocumented or synthetic fixture behavior without a
   tracked verification task.

## Runtime data and lifecycle

The integration should create one coordinator per configured device or endpoint.
Home Assistant owns setup and unload. All background tasks and polling must be
canceled on unload, and setup must clean up resources on failure.

Entity identifiers and unique IDs must be stable across restart and coordinator
updates. Any migration affecting unique IDs or config entries needs a tested
upgrade path.

## Compatibility evidence

The minimum declared targets are Home Assistant 2024.12.0 and Python 3.13.
These values describe development intent. A release can claim compatibility only
after:

- automated tests run against the relevant Home Assistant version;
- config flow and lifecycle tests use Home Assistant's test harness;
- the protocol is verified against real, identified firmware/hardware; and
- any known limitations are documented in the release notes.

## Security and safety boundary

Protocol clients must operate without privileged network assumptions and must
not issue commands merely by loading the integration. Controls must preserve
device-local safeguards. Authentication material belongs in Home Assistant
config-entry storage, never source files, fixtures, logs, or diagnostics.

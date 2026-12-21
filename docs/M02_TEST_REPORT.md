# M02 test report

M02 automated tests use synthetic OCEAN and Mempool fixtures only. They make no
live network requests and do not establish OCEAN worker/account API or device
compatibility.

## Automated validation

Executed in the implementation environment:

```text
ruff check .
ruff format --check .
pytest -q
```

Results:

- Ruff check: passed
- Ruff format check: passed, 94 files checked
- Pytest: 113 passed
- Python: 3.13.18
- Home Assistant: 2026.2.3

Project targets remain Python >=3.13 and Home Assistant >=2024.12.0. This run
provides evidence for Python 3.13.18 and Home Assistant 2026.2.3 only; it does
not establish exact compatibility with Home Assistant 2024.12.0 or every
subsequent release. Synthetic fixtures are not release-by-release or real-pool
compatibility evidence.

## API coverage and follow-up

The documented Mempool pool-level endpoints are covered by offline adapter,
parser, cache, lifecycle, entity, config-flow, and diagnostics tests. OCEAN
worker and account parsing is implemented and wired to explicitly configured
accounts through a separate coordinator. Offline coverage now includes all
seven live-confirmed windows, errorless 200 envelopes, API errors, numeric
timestamps, nulls, malformed types, no/multiple workers, 403/429/5xx/timeout,
backoff/recovery, stale data, config flow, lifecycle, cancellation, and
redaction. Product activation and terms acceptance remain blocked.

Validation includes the six EH/s/block-height/time sensors, independent
900/300/3600-second default intervals, configurable pool intervals, persisted
`pool_account` entries, legacy `ocean` loading, selected-Mempool unload/reload
ordering, Home Assistant storage round trips for manual mappings, stale manual
mappings, duplicate-observation correlation, parser rejection cases, and
privacy-safe aggregate mapping diagnostics.

## Remaining limitations

- Account/worker field release is limited to the evidence supplied by issue
  #19; normal CI uses synthetic fixtures and proves no live-account behavior.
- No live Mempool or OCEAN response was captured.
- Home Assistant 2024.12.0 was not executed in this validation run.
- Worker matching and correlation helpers are tested synthetically but are not
  active production telemetry.
- Worker implementation remains tracked in
  [issue #13](https://github.com/northpower25/ha_bitcoin_home_mining_manager/issues/13).
- `statsnap.unpaid`, amount units, payout/lightning histories, shares, best
  shares, and worker-activity entities remain blocked.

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
- Pytest: 105 passed
- Python: 3.12.3
- Home Assistant: 2024.12.0

Project targets remain Python >=3.13 and Home Assistant >=2024.12.0. The test
environment did not provide Python 3.13, so compatibility with Python 3.13 is
not claimed as verified. Metadata and synthetic fixtures are not treated as
release-by-release or real-device compatibility evidence.

## API coverage and follow-up

The documented Mempool pool-level endpoints are covered by offline adapter,
parser, cache, lifecycle, entity, config-flow, and diagnostics tests. OCEAN
worker and account calls remain `CONTRACT_UNVERIFIED` / `UNSUPPORTED`; no
production endpoint or worker parser is enabled. Real API-contract evidence,
rate-limit policy confirmation, and anonymized real responses remain required
before enabling worker/account functionality.

The follow-up adds verification for the six EH/s/block-height/time sensors,
900/300/3600-second coordinator intervals, persisted `pool_account` entries,
legacy `ocean` loading, and selected-Mempool unload/reload ordering.

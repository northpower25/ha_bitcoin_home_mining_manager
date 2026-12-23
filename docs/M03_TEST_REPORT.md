# M03 test report

## Executed checks

The implementation is validated locally with offline synthetic fixtures.
No live miner, pool account, or energy system was used.

```bash
ruff check .
ruff format --check .
pytest -q tests/test_dashboard.py
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
npm audit --audit-level=high
git diff --exit-code -- custom_components/bitcoin_home_mining_manager/frontend/dist
```

Results from the completed implementation run:

- Python: Ruff and format checks passed; `266` pytest tests passed.
- Frontend: type check and ESLint passed; `23` Vitest tests passed on
  2026-12-23.
- Vite produced both versioned frontend bundles.
- `npm audit` reported no vulnerabilities.

The dashboard backend tests cover empty and configured snapshots, immutable
contracts, privacy filtering, normalized units, stale/offline behavior,
WebSocket results/errors, subscription cleanup, diagnostics, and idempotent
frontend registration. Frontend tests cover formatting, configuration
validation, WebSocket transport, component lifecycle, card modes, and
absence of fabricated history. The added coverage verifies the complete history
window, required 4h configuration, gap/extrema-preserving downsampling, and
shared chart controller zoom, pan, cursor, live-extension, and reset behavior.

## CI coverage

`validation.yml` runs Node 22 frontend install, type checking, ESLint,
Vitest, Vite build, and a clean-diff check for the shipped bundles. Existing
Python CI continues to run Ruff, format checking, and pytest; validation
continues to run HACS and hassfest.

## Known limitations

- The minimum Home Assistant and Python versions are project targets; this
  offline report does not establish release-by-release compatibility.
- Browser screenshots and a real Home Assistant visual/browser acceptance run
  are not produced in the offline test environment.
- Chart availability depends on Recorder/history and enabled integration
  entities.
- No verified historical event source exists yet, so event-marker acceptance
  and visual event timelines remain intentionally unavailable.
- Energy cost history remains owned by M04; M03 does not synthesize interval or
  cumulative costs when the snapshot does not provide compatible values.
- Hardware, firmware, OCEAN, Mempool, and energy fixtures are synthetic and
  require real-provider verification.
- M03 does not implement hardware control, automation, profitability, or PV,
  battery, or rule-engine behavior.


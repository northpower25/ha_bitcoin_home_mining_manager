# M03 frontend implementation

The frontend is a read-only TypeScript/Lit client built with Vite. Home
Assistant's authenticated WebSocket connection is the only data transport.
The browser never contacts a miner or external provider directly.

## Shipped surfaces

- `mining-dashboard.js`: custom dashboard panel with overview, miner, pool,
  network, energy, events, future-control, and diagnostics views.
- `mining-card.js`: Lovelace card, preview registration, and HA 2024.12-compatible
  visual card editor. Its exact view contract is `overview`, `miner`, `pool`,
  `network`, or `energy`.

Both artifacts are built from `frontend/` into
`custom_components/bitcoin_home_mining_manager/frontend/dist/`.

## Behavior and safety

- The client consumes only versioned, privacy-filtered
  `bitcoin_home_mining_manager/dashboard/*` messages.
- Missing, unavailable, malformed, and stale values remain visually distinct
  from numeric zero.
- All subscriptions return cleanup handlers and are disconnected when a custom
  element unloads.
- English and German strings are selected from the Home Assistant language.
- The dashboard includes diagnostics; capability flags gate the corresponding
  detail views.
- Miner and pool Lovelace views require `miner_id` or `pool_id`. The editor
  populates those selections from a privacy-filtered dashboard snapshot.
- Compact layout, chart toggle, and bounded history-window preferences are
  represented in the card config. The snapshot contains a privacy-filtered
  entity allow-list for Home Assistant Recorder queries. Charts plot only
  returned observations and report missing history; the frontend never creates
  synthetic samples or accumulates a second history database.
- Miner details add optional identity, measurements, counters, and observation
  fields only when present. Pool, network, and energy data use structured metric
  views rather than raw dictionary dumps.
- The panel exposes miner and 1h/4h/24h/7d/all range selection. Miner history
  uses a reusable synchronized chart group for hashrate, temperature/hardware,
  and calculated efficiency. Shared cursor, zoom, pan, reset, series toggles,
  keyboard cursor movement, UTC labels, and explicit Recorder-failure states
  are handled in the client without a second history database.
- Historical efficiency points are calculated only from power and H/s
  observations with identical timestamps. Missing or zero H/s produces no
  efficiency point. The client does not calculate energy costs; M04 remains
  responsible for cost accounting.
- The events view and future-control view are truthful empty/read-only states.
  No event is inferred from transient sensor changes, and no control command
  is exposed.
- The UI exposes no write controls and does not authorize provider or hardware
  commands.

Provider shapes and synthetic backend fixtures remain subject to real-service
and real-device verification. The Home Assistant 2024.12.0 target is not claimed
as tested compatibility from this frontend build alone.

## Local validation

```bash
cd frontend
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

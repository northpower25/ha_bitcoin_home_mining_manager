# Repository-wide Copilot instructions

This repository builds a planned Home Assistant custom integration. Preserve the
foundation boundaries until a milestone explicitly changes them.

## Compatibility and claims

- Target Home Assistant `>=2024.12.0` and Python `>=3.13`.
- Never present these targets as tested compatibility without evidence from
  that exact version.
- Do not invent miner APIs, endpoints, credentials, schemas, units, models, or
  firmware behavior. Label all fixtures and fixture-derived contracts as
  synthetic and in need of real-device verification.
- Keep unknown state distinct from zero and do not optimistically authorize a
  control action.

## Home Assistant implementation

- Keep runtime code under `custom_components/bitcoin_home_mining_manager`.
- Use asynchronous I/O and Home Assistant's config-entry, coordinator, entity,
  diagnostics, and repair mechanisms.
- Keep protocol logic separate from entities and UI wording.
- Bound polling, timeouts, retries, and background tasks; cancel work on unload.
- Make config-entry identifiers stable and provide migrations when storage
  changes.
- Redact all secrets from logs, exceptions, diagnostics, and test snapshots.

## Change quality

- Make narrowly scoped changes and update directly affected documentation.
- Add tests for every behavior and edge case introduced.
- Never weaken safety behavior to satisfy a test.
- Run `ruff check .`, `ruff format --check .`, and `pytest` after relevant
  Python changes.
- Do not claim hardware or protocol verification from mocks.
- Review dependency additions for maintenance, Python 3.13, licensing, and
  Home Assistant compatibility.

## Safety

Mining devices carry electrical and thermal hazards. Writes must be explicit,
conservative, reversible where the device supports it, and safe on timeout or
malformed data. Home Assistant and this integration are not substitutes for
manufacturer, electrical, fire, or ventilation safeguards.

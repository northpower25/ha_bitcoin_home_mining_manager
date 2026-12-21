---
applyTo: "tests/**"
---

# Test instructions

- Use `pytest-homeassistant-custom-component` for Home Assistant lifecycle and
  config-flow behavior.
- Keep files under `tests/fixtures/axeos/` explicitly treated as synthetic; do
  not present them as captured API traffic or real firmware evidence.
- Cover malformed, partial, stale, contradictory, timed-out, and canceled cases
  as well as success.
- Test that secrets are absent from diagnostics, logs, exceptions, and
  snapshots.
- Preserve read-only behavior; unknown coordinator state must never authorize
  a future control path.
- Use deterministic clocking and avoid live network access in the test suite.
- Record the exact Home Assistant and Python versions in compatibility reports.
- Expand Home Assistant harness coverage for reconfiguration, options
  persistence, entity transitions, cancellation, and setup cleanup before
  claiming complete lifecycle verification.

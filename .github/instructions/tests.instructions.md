---
applyTo: "tests/**"
---

# Test instructions

- Use `pytest-homeassistant-custom-component` for Home Assistant lifecycle and
  config-flow behavior.
- Mark fixtures as synthetic and do not present them as captured API traffic.
- Cover malformed, partial, stale, contradictory, timed-out, and canceled cases
  as well as success.
- Test that secrets are absent from diagnostics, logs, exceptions, and
  snapshots.
- Assert safe behavior for controls when coordinator state is unknown.
- Use deterministic clocking and avoid live network access in the test suite.
- Record the exact Home Assistant and Python versions in compatibility reports.

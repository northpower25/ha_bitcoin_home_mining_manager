# Guided setup test report

## Automated evidence

Focused tests cover:

- dependency expansion and deterministic ordering;
- unique reuse and explicit selection among multiple sources;
- unavailable and deleted completed entries;
- interrupted one-entry flow reconciliation;
- plan serialization without provider connection data;
- guided entry selection, module validation, provider handoff, restart, and
  resume behavior; and
- the replacement of the previously deferred guided-setup entry point.

The repository targets Home Assistant 2024.12.0 or newer and Python 3.13 or
newer. Local sandbox runs for this report used the available Home Assistant
2024.12.5 and Python 3.12 environment for implementation feedback; that run is
not compatibility evidence for the project's Python 3.13 target. Exact
Python 3.13 and Home Assistant CI evidence must come from the repository
workflow.

## Manual and hardware evidence pending

No real Home Assistant desktop or mobile visual acceptance was performed in
the coding sandbox. Browser layout, translations in a running frontend,
keyboard/mobile navigation, and physical-device behavior remain release
acceptance items.

Provider and worker fixtures are synthetic. They prove local flow, parser,
planner, and persistence behavior only. They do not verify a particular miner
model, firmware, Mempool instance, OCEAN account, worker API contract, tariff
entity, or energy measurement on real infrastructure.

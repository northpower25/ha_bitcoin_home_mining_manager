---
applyTo: "custom_components/**"
---

# Home Assistant instructions

- Implement a config flow before runtime behavior is advertised as usable.
- Store credentials only in config entries. Redact secrets in diagnostics.
- Use `DataUpdateCoordinator` or an equally appropriate HA-native lifecycle for
  polling and availability.
- Complete setup and teardown deterministically; cancel tasks and close clients
  on unload and setup failure.
- Use stable entity unique IDs and include a tested migration when identity
  changes.
- Prefer Home Assistant entity descriptions and device classes over custom state
  semantics.
- Controls require explicit user intent, safe defaults, bounded timeout, and
  tests for unknown/stale device state.
- Validate against the stated Home Assistant target. Document the actual tested
  version rather than inferring compatibility from metadata.

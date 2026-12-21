---
applyTo: "custom_components/**"
---

# Home Assistant instructions

- The integration has a config flow and config-entry lifecycle. Preserve them
  when changing setup, options, or reconfiguration.
- Store credentials only in config entries. Redact secrets in diagnostics.
- Use `DataUpdateCoordinator` or an equally appropriate HA-native lifecycle for
  polling and availability.
- Complete setup and teardown deterministically; cancel tasks and close clients
  on unload and setup failure.
- Use stable entity unique IDs and include a tested migration when identity
  changes.
- Prefer Home Assistant entity descriptions and device classes over custom state
  semantics.
- M00 is read-only and declares command capabilities unsupported. Future
  controls require explicit user intent, safe defaults, bounded timeout, and
  tests for unknown/stale device state.
- Validate against the stated Home Assistant target. Document the actual tested
  version rather than inferring compatibility from metadata.
- Firmware and hardware compatibility is unverified until tested against an
  identified real device and exact firmware release.

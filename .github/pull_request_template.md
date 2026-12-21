## Summary

<!-- What changed and why? Keep the description factual. -->

## Type of change

- [ ] Documentation or metadata
- [ ] New integration behavior
- [ ] Bug fix
- [ ] Compatibility or migration
- [ ] Safety/security improvement

## Verification

- [ ] Home Assistant target: `<!-- exact tested version(s) -->`
- [ ] Python target: `<!-- exact tested version(s) -->`
- [ ] `ruff check .`
- [ ] `ruff format --check .`
- [ ] `pytest`

Describe manual validation:

<!-- State the exact HA/Python versions. -->

## Protocol and fixture statement

- [ ] No firmware/model compatibility claim was added without real-device evidence.
- [ ] New fixtures are explicitly synthetic, if any.
- [ ] Any claimed protocol behavior has attributable verification evidence.
- [ ] Hardware/firmware remains labeled unverified where not tested.

## Safety and privacy

- [ ] Unknown/stale state fails safely.
- [ ] Write behavior is explicitly tested or not changed.
- [ ] No secrets or private device data are included.
- [ ] Diagnostics and logs were reviewed for redaction.
- [ ] The change preserves M00 read-only behavior unless separately designed.

## Documentation

- [ ] `README.md` and affected uppercase contract docs are updated.
- [ ] `CHANGELOG.md` is updated for user-visible or compatibility changes.

## Limitations

<!-- Remaining risks, exact unverified models/firmware, and test gaps. -->

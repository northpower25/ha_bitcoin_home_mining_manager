---
applyTo: "**/*.md"
---

# Documentation instructions

- Describe M00 as implemented read-only behavior, while distinguishing
  implemented parser hypotheses from real hardware/firmware compatibility.
- State that Home Assistant 2024.12.0+ and Python 3.13+ are minimum project
  targets until exact test evidence exists.
- Identify generated or invented responses as **synthetic fixtures** and state
  that they require real API/hardware verification.
- Do not include credentials, private hosts, raw device dumps, or personal data.
- Use relative repository links when practical and keep commands copyable.
- Update `CHANGELOG.md` for user-visible or compatibility-significant changes.
- Keep the seven uppercase contract documents complete:
  `SPEC.md`, `ARCHITECTURE.md`, `API_CONTRACTS.md`, `ENTITY_CONTRACTS.md`,
  `TESTING.md`, `SECURITY.md`, and `ROADMAP.md`.

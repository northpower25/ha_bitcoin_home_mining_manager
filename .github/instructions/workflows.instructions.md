---
applyTo: ".github/workflows/*"
---

# Workflow instructions

- Use a minimal `permissions` block and never request write access for
  untrusted pull-request code.
- Pin third-party actions to maintained major or immutable versions, and avoid
  executing repository-controlled code from privileged contexts.
- Use Python 3.13 for consistency with project metadata.
- Fail on invalid JSON/TOML, lint, type-independent metadata, or test errors.
- Separate required checks from optional hardware-specific or external-service
  jobs.
- A workflow may skip future integration validators only while the integration
  package does not exist; do not silently skip failures after it exists.

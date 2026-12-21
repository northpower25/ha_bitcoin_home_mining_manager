---
applyTo: ".github/workflows/*"
---

# Workflow instructions

- Use a minimal `permissions` block and never request write access for
  untrusted pull-request code.
- Pin third-party actions to maintained major or immutable versions, and avoid
  executing repository-controlled code from privileged contexts.
- Use Python 3.13 for consistency with project metadata.
- Keep workflow files exactly named `python.yml`, `validation.yml`, and
  `release.yml`. Keep publishing manual-only through `workflow_dispatch`.
- Fail on invalid JSON/TOML, lint, type-independent metadata, or test errors.
- Separate required checks from optional hardware-specific or external-service
  jobs.
- Run HACS and hassfest now that the integration package exists; do not skip
  failures with a package-existence guard.

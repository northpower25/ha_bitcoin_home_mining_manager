---
applyTo: "**/*.py"
---

# Python instructions

- Use Python 3.13-compatible syntax, explicit type hints for public boundaries,
  and async I/O for network and Home Assistant operations.
- Keep protocol adapters independent of Home Assistant entities. Preserve the
  implemented `MinerAdapter` boundary and documented error taxonomy.
- Use immutable models where practical. Preserve the distinction between zero,
  missing, unavailable, and malformed.
- Do not catch `BaseException`. Catch narrow errors and chain translated errors
  without copying secrets into the message.
- Keep retries bounded and task cancellation visible.
- Add focused pytest coverage for success, failure, timeout, cancellation,
  malformed data, and redaction.
- The AxeOS fields under `tests/fixtures/` are synthetic; never label their
  model, firmware, units, or response shape as verified.
- M00 is read-only. Do not add command methods or entity controls without a
  separately verified contract and safety behavior.

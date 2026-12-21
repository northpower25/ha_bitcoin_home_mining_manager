---
applyTo: "**/*.py"
---

# Python instructions

- Use Python 3.13-compatible syntax, explicit type hints for public boundaries,
  and async I/O for network and Home Assistant operations.
- Keep the API client independent of Home Assistant entities. It must normalize
  values and raise a small, documented error taxonomy.
- Use immutable models where practical. Preserve the distinction between zero,
  missing, unavailable, and malformed.
- Do not catch `BaseException`. Catch narrow errors and chain translated errors
  without copying secrets into the message.
- Keep retries bounded and task cancellation visible.
- Add focused pytest coverage for success, failure, timeout, cancellation,
  malformed data, and redaction.
- Never label synthetic test data as vendor-verified.

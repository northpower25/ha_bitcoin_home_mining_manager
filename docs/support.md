# Support and limitations

## Before reporting an issue

Confirm the exact:

- Home Assistant Core version;
- integration release or commit;
- Python version;
- miner manufacturer, model, and firmware, when known;
- installation method; and
- steps required to reproduce the problem.

Remove passwords, tokens, cookies, IP addresses, and private hostnames from logs
and diagnostics. Do not publish packet captures or device dumps without a
complete review for secrets and personal data.

## Expected diagnostics

Reports should state whether the issue occurs during setup, polling, reload,
unload, or a user-requested control action. Include timestamps and sanitized
tracebacks. For a suspected protocol mismatch, identify the evidence used to
establish the endpoint and payload.

## Not supported yet

- Any specific miner, API, firmware, or control command.
- Any Home Assistant version as experimentally verified.
- Direct or indirect guarantees about profitability, uptime, or safety.
- Protection against incorrect electrical installation, inadequate cooling, or
  manufacturer safeguard failures.

Synthetic fixtures and their expected behavior are for automated tests. They
must not be submitted as evidence that a vendor supports an API.

## Safety-sensitive failures

Stop the affected device through its documented local mechanism when there is
an electrical, thermal, smoke, or hardware concern. Do not use the integration
as an emergency-stop mechanism. Report a software issue only after the
equipment is safe.

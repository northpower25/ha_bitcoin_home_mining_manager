# Guided setup implementation

## Coordination strategy

The guided setup uses a separate versioned plan stored through the Home
Assistant `Store` helper. The plan is not a provider config entry and is never
consulted by provider runtime code.

For each module, the planner:

1. expands prerequisites in deterministic Mempool, miner, pool-account,
   worker, and energy order;
2. inventories current integration entries and load state;
3. reuses one suitable loaded entry, or requires an explicit choice when there
   are several;
4. validates each missing component with its existing provider form;
5. keeps the validated form results only in the active flow; and
6. creates and sets up all provider entries, in dependency order, after the
   final confirmation.

## Persistence and failure boundaries

The persisted allow-list contains plan IDs, timestamps, selected modules,
statuses, step dependencies, stable target identities, and completed config
entry IDs. It does not contain URLs, hosts, accounts, credentials, worker
payloads, tariff values, or raw form data. Collected provider form values are
kept only in memory so a canceled or restarted browser flow cannot persist
sensitive data.

Unknown or future plan schemas are rejected. A missing completed entry or an
unloaded/failed existing provider blocks progress. Canceling a provider flow
or discarding the plan does not remove or rewrite provider entries. A later entry setup failure can leave earlier dependency entries created, but
no entry is created before the final confirmation.

Worker assignment reuses the existing integration-scoped mapping store. It
requires a loaded account observation and an explicit miner/worker selection.
Leaving both fields empty is a valid **not assigned** decision. Similar names,
hashrates, or wallet identifiers are never used as automatic proposals.
When a pool account is also being collected for final creation, its workers do
not yet exist to review. The worker step is still shown in setup order and can
be skipped without inventing an assignment; a real mapping can be configured
later from the account options.

## Native Home Assistant limitations

The final confirmation uses Home Assistant's public config-entry creation and
setup API; entries are still independent and retain their normal lifecycle.
The implementation does not use `async_show_progress`, custom HTML, DOM access,
or provider-specific setup code from the flow. A flow reopened after an
interruption resumes safely from the sanitized plan and recollects any
non-persisted form values.

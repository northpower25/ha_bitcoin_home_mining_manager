# Guided setup implementation

## Coordination strategy

Home Assistant 2024.12 supports one config entry per completed config flow.
The guided setup therefore uses a separate versioned plan stored through the
Home Assistant `Store` helper. The plan is not a provider config entry and is
never consulted by provider runtime code.

For each module, the planner:

1. expands prerequisites in deterministic Mempool, miner, pool-account,
   worker, and energy order;
2. inventories current integration entries and load state;
3. reuses one suitable loaded entry, or requires an explicit choice when there
   are several;
4. hands a missing component to its existing validated one-entry flow; and
5. reconciles newly visible entries when guided setup is reopened.

## Persistence and failure boundaries

The persisted allow-list contains plan IDs, timestamps, selected modules,
statuses, step dependencies, stable target identities, and completed config
entry IDs. It does not contain URLs, hosts, accounts, credentials, worker
payloads, tariff values, or raw form data.

Unknown or future plan schemas are rejected. A missing completed entry or an
unloaded/failed existing provider blocks progress. Canceling a provider flow
or discarding the plan does not remove or rewrite provider entries. A later
module failure cannot roll back entries already created by completed ordinary
flows.

Worker assignment reuses the existing integration-scoped mapping store. It
requires a loaded account observation and an explicit miner/worker selection.
Leaving both fields empty is a valid **not assigned** decision. Similar names,
hashrates, or wallet identifiers are never used as automatic proposals.

## Native Home Assistant limitations

The implementation does not use `async_show_progress` as a progress bar,
custom HTML, DOM access, private config-entry constructors, or direct config
entry registry writes. Home Assistant ends the current flow when a provider
entry is created. The visible summary is the resume point: reopen **Guided
first-time setup** after that completion to inventory the new entry and
continue.

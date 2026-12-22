# Native setup flows

Home Assistant forms and selectors are the only setup UI. The flow contains no
HTML, CSS, frontend resource, DOM manipulation, or custom panel.

## Independent paths

- **Home Miner**: choose bounded private discovery or manual entry, validate
  the read-only firmware identity, then create one miner entry.
- **Bitcoin network / Mempool**: normalize and validate one provider URL and
  select fiat currencies, then create one network entry.
- **OCEAN mining pool**: select an existing Mempool source, validate one
  public account, and create one pool-account entry.
- **Electricity tariff and energy management**: select a tariff source,
  validate its input, select one assignment scope, review, and create one
  energy entry.

Discovery is asynchronous, private-IPv4-only, concurrency bounded, and capped
at 254 hosts. No successful result is adopted without the same validated
identity probe used by manual setup.

## State and navigation

Each active flow keeps only:

1. the provider mode;
2. the current native step;
3. validated input accumulated in the flow instance;
4. existing entries used for duplicate and dependency checks;
5. the final validation status.

Configuration is persisted only by the flow's final create or update result.
Re-rendering a validation error retains submitted values. Back behavior is not
invented; Home Assistant supplies it where supported, and ordinary forms are
the native alternative.

## Options and reconfigure

Options are provider-specific. They validate polling intervals, mappings,
tariff sources, and assignments before replacement. Reconfigure preserves the
miner, Mempool, pool-account, or tariff identity and reloads only the changed
entry. Existing unique IDs and entity IDs are not migrated implicitly.

## Guided first-time setup

The first dialog also offers **Guided first-time setup**. The guided flow is a
coordinator, not a monolithic provider entry. It stores a versioned,
allow-listed setup plan in Home Assistant storage and can persist only module
choices, step state, stable entry IDs, and stable provider identities. It never
stores hosts, URLs, account IDs, form values, or credentials.

The module selector supports Mempool, miners, pool accounts, worker
assignments, and energy tariffs. Dependencies are expanded deterministically:
Mempool precedes OCEAN, and workers require a miner and pool account. Loaded
entries with one suitable identity are reused; multiple suitable entries
require an explicit selection. Existing unloaded or failed entries are shown as
blocked rather than bypassed with a duplicate.

Each provider step hands off to the same native one-entry validation and
creation path used by its independent setup option. A successful
provider-entry creation ends that Home Assistant flow. Reopening the guided
setup reconciles the persisted plan with current config entries and offers the
next action. A canceled provider flow therefore has no provider-side effect.
Completed entries are retained if a later step fails or is canceled.

Worker assignment is only a manual, explicit action over successfully loaded
OCEAN worker observations. It uses the existing integration-scoped mapping
store and allows the relationship to be skipped. Additional miners are added
one entry at a time through **Add another miner**; no multi-entry background
write is used.

Home Assistant 2024.12 flow lifecycle remains the boundary: it creates one
entry per user flow and does not provide a supported atomic multi-entry
transaction for these paths. The guided plan is the native resume strategy and
must not be treated as a second provider config entry.

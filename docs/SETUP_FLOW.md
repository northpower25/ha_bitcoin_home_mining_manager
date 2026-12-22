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

## Guided setup boundary

A future guided setup milestone depends on the accepted multi-entry
coordination contract in [CONFIG_ENTRY_CONTRACTS.md](CONFIG_ENTRY_CONTRACTS.md).
Until an officially supported multi-entry mechanism is selected, each
independent provider must complete through its native one-entry path.

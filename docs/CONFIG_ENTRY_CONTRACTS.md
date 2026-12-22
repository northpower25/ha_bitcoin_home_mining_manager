# Config-entry contracts

## Independent provider entries

Each provider is stored as one independent Home Assistant config entry.
Reconfiguration changes an existing entry; it must not create a replacement.

| `provider_type` | Stable identity | Required dependency |
| --- | --- | --- |
| `miner` | validated hardware `miner_id` | none |
| `mempool` | normalized provider instance URL | none |
| `pool_account` | pool and account identity | one existing Mempool entry |
| `energy` | profile `tariff_id` | none |

Entry data contains identity and connection fields. Mutable polling and user
preferences belong in options. A migration must be explicit; no setup or
options flow may rewrite an entry unique ID, device identifier, or entity
identifier implicitly.

Provider validation completes before `async_create_entry` or
`async_update_entry`. On an error the entry remains unchanged and the submitted
form values are retained. Duplicate checks run again before persistence to
cover a flow that stayed open while another entry was added.

## Relationships

OCEAN accounts reference the config-entry ID of their selected Mempool source.
The source does not own the account identity. Miner/worker relationships are
stored in the integration-scoped mapping store and are never represented with
bidirectional `via_device` relationships.

## Multi-entry boundary

Home Assistant 2024.12 config flows create one entry per user flow. Provider
flows therefore do not use private config-entry constructors or registry
writes to create unrelated entries in the background. Guided setup coordinates
these ordinary one-entry flows with an integration storage plan. It hands the
next step to the normal validated provider path, persists no provider secrets,
and reconciles the plan after the flow is reopened.

The plan is not a config entry and is not authoritative for provider
operation. A config entry can be reused only after inventory confirms its
current loaded state. Missing completed entries and existing failed entries
block progress. Canceling or finishing the plan does not delete, reload, or
rewrite provider entries.

## Reload and failure behavior

Options and reconfigure operations validate atomically, update only their own
entry, and reload only that entry. Cancellation or validation failure performs
no persistence. Provider setup creates no entry until its final confirmation.

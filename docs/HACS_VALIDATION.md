# HACS validation

The pull-request HACS run validated commit
`099723ffff6e9f2dfb6b7f9e5d293d1ac8d172a4` with `hacs/action@main`.
Hassfest, repository metadata validation, Ruff, and pytest succeeded.

## Reported HACS results

| Result | Cause | Classification | Resolution |
| --- | --- | --- | --- |
| `The repository has no description` | GitHub repository description was empty | GitHub repository setting | Set the description shown below in the repository settings |
| `The repository has no valid topics` | GitHub repository topics were empty or invalid | GitHub repository setting | Set the topics shown below in the repository settings |
| `The repository does not provide brand assets and is not listed in the Home Assistant brands repository` | No file existed at `custom_components/bitcoin_home_mining_manager/brand/icon.png` | Branding resource in this repository | Add an integration-local `icon.png` at that exact path |
| `The integration manifest has no categories` | `categories` was absent from `manifest.json` | Manifest warning, not a HACS failure | Add one or more current, valid Home Assistant categories |

`hacs.json` passed validation without changes. The workflow invokes HACS
normally and its checks remain enabled; the job failure was not caused by
outdated or weakened CI logic.

The HACS branding validator used by the job looks only for
`custom_components/bitcoin_home_mining_manager/brand/icon.png` when
`content_in_root` is `false`. A file in `custom_components/brand/` does not
satisfy that check. The fallback is registration in Home Assistant's brands
repository, which is not present for this domain.

The current HACS validation code treats `categories` as optional but emits a
warning when it is missing. If supplied, the list must contain one to three
unique category identifiers from Home Assistant's current category list.

## Revalidation

The manual validation run for commit
`a2b80ececdecf5a643a2ae321fcfec668d2d8f3a` confirmed that branding,
categories, description, `hacs.json`, and the integration manifest all passed
their HACS checks. HACS still failed only because GitHub returned no valid
repository topics. Hassfest exposed one manifest issue introduced by the
category update: keys must remain in the order `domain`, `name`, then
alphabetically. That ordering is corrected in this branch.

## Repository-owner settings

If a future run still reports `description` or `topics`, update **GitHub
repository → Settings → General**:

- Description:
  `Home Assistant integration for monitoring and managing Bitcoin home miners, mining pools, energy usage and performance.`
- Website:
  `https://github.com/northpower25/ha_bitcoin_home_mining_manager`
- Topics:
  `home-assistant`, `hacs`, `bitcoin`, `bitcoin-mining`, `home-mining`,
  `mining-monitoring`, `custom-integration`, `axeos`

These values are GitHub metadata and cannot be stored in a commit.

## Scope and limitations

This fix changes packaging metadata and local branding only. It does not
change M01 provider behavior or M00 core contracts. The Home Assistant
minimum target remains `2024.12.0`, and Python `3.13` remains the project
target; these values are not evidence of version-by-version compatibility.

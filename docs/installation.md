# Installation

## Current status

M00 is a documentation and metadata baseline. There is no
`custom_components/bitcoin_home_mining_manager` package, config flow, or
release artifact to install yet. Adding this repository to HACS or copying it
into Home Assistant will therefore not create an integration.

## Planned HACS installation

After a validated integration release exists:

1. Add this repository as a HACS custom repository if it is not listed in the
   default HACS catalog.
2. Install the latest version that explicitly lists the Home Assistant version
   in use as tested.
3. Restart Home Assistant.
4. Add **Bitcoin Home Mining Manager** from **Settings > Devices & services**.

Installation instructions must be updated with the actual discovery and
configuration requirements when an evidence-backed protocol is implemented.
Do not infer credentials or network settings from fixtures.

## Manual installation for future releases

At release time, copy the complete
`custom_components/bitcoin_home_mining_manager` directory from a signed or
trusted release artifact into the Home Assistant `custom_components` directory,
preserving its internal structure, and restart Home Assistant. Do not copy
work-in-progress source into a production instance merely to bypass HACS.

## Compatibility

The project targets Home Assistant 2024.12.0 or newer and Python 3.13 or newer.
Compatibility is provisional and must be confirmed by actual automated and
integration tests. A HACS installation alone is not proof of compatibility.

## Removal

Once installed in the future, remove the integration entry in Home Assistant
before deleting its custom-component directory. Restart Home Assistant after
removal and verify that no dependent automations or dashboards remain.

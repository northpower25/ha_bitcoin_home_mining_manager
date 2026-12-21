# Installation

## Compatibility before installing

Home Assistant 2024.12.0 is the minimum HACS metadata target. M00 has not been
verified on real AxeOS hardware or against a published firmware matrix. Use a
test instance first and confirm the exact miner model and firmware independently.

The integration requires a trusted local endpoint that answers
`GET /api/system/info` without authentication. A missing URL scheme defaults to
HTTP. Embedded credentials in the host are rejected.

## HACS

1. Add
   `https://github.com/northpower25/ha_bitcoin_home_mining_manager` as a HACS
   custom repository if it is not in the default catalog.
2. Install **Bitcoin Home Mining Manager**.
3. Restart Home Assistant.
4. Open **Settings > Devices & services > Add integration**.
5. Search for **Bitcoin Home Mining Manager**, enter the miner host, and finish
   the probe.

Only install a release whose notes state the tested Home Assistant and firmware
evidence appropriate for your environment.

## Manual installation

Copy the complete `custom_components/bitcoin_home_mining_manager` directory to:

```text
<home-assistant-config>/custom_components/bitcoin_home_mining_manager
```

Restart Home Assistant, then add the integration through the UI. Copying from a
reviewed release is preferred to copying an arbitrary development checkout.

## Options and reconfiguration

The options flow changes the polling interval from 5 through 300 seconds.
Reconfiguration can update the host, but the new endpoint must identify the
same stable miner. If the response has only a host-derived fallback identity,
moving that entry to another host is rejected.

## Removal

Remove the config entry in **Settings > Devices & services** before deleting
the custom-component directory. Restart Home Assistant and review dependent
automations and dashboards.

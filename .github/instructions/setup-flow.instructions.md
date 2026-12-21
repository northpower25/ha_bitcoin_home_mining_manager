---
applyTo: "custom_components/**/config_flow.py,docs/setup-flow/**"
---

- Keep every setup step backed by real validation; never simulate discovery or
  pool responses.
- Preserve separate miner, Mempool, pool-account, and worker identities.
- Never repurpose `via_device` for bidirectional miner/worker relationships.
- Keep miner-worker relationships in the integration-scoped mapping store.
- Discovery must remain asynchronous, private-network-only, timeout-bounded,
  concurrency-bounded, and capped at 254 hosts.
- Do not invent mDNS services, DHCP OUIs, miner endpoints, firmware fields, or
  provider username conventions. Document unverified contracts.
- Add tests for every added flow branch and manual/automatic/conflict mapping
  behavior.
- Keep existing config-entry, device, and entity unique IDs stable.

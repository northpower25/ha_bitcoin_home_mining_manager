# M03 UI specification

## Surfaces

- **Sidebar:** `Bitcoin Mining` opens overview, miners, pools, network, energy,
  and diagnostics views.
- **Lovelace:** `custom:bitcoin-mining-card` supports `overview`, `miner`,
  `pool`, `network`, and `energy`.

The panel and card are independent. Both use the same schema-v1 WebSocket
contract and no provider-specific browser clients. Card selection is configured
with a visible title plus `miner_id` or `pool_id`; invalid IDs produce a
readable unavailable state.

## Interaction and layout

Layouts use Home Assistant CSS custom properties and responsive grids. The
sidebar switches to touch-friendly horizontal navigation on narrow screens.
The card supports compact mode, optional bounded history charts, and 1/6/24
hour or 7 day windows.

Status is expressed with text and a quality badge, not color alone. Unknown,
unavailable, stale, estimated, and invalid values are visually distinct from
numeric zero. Inputs retain visible focus, SVG charts have accessible labels,
and tables can scroll without forcing the page to overflow.

## History

Charts display sampled Recorder observations for entities explicitly
allow-listed by the backend. They retain gaps by drawing only actual points;
they do not generate points, interpolate unavailable data, or maintain a
second history database. If Recorder or history is unavailable, the UI reports
that state.

## Read-only boundary

M03 has no buttons, services, or commands for restarting miners, changing
pools, updating firmware, switching smart plugs, or controlling energy
equipment. Future policy contracts remain documentation only and require a
separate verified safety and authorization design.


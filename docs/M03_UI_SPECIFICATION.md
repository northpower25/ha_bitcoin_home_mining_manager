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
The card supports compact mode. The panel and card offer Recorder-backed
history windows of 1, 4, or 24 hours, 7 days, or the complete actually
available range.

Status is expressed with text and a quality badge, not color alone. Unknown,
unavailable, stale, estimated, and invalid values are visually distinct from
numeric zero. Inputs retain visible focus, SVG charts have accessible labels,
and tables can scroll without forcing the page to overflow.

## History

Miner charts display synchronized hashrate and temperature/hardware views.
They share cursor, viewport, zoom, pan, and reset state; individual series can
be hidden. A third efficiency chart is derived only from power and H/s
observations at identical timestamps. Chart data is downsampled without
connecting across missing observations.

Charts display sampled Recorder observations for entities explicitly
allow-listed by the backend. They retain gaps by drawing only actual points;
they do not generate points, interpolate unavailable data, or maintain a
second history database. If Recorder or history is unavailable, the UI reports
that state.

Historical event markers are not generated from ordinary sensor changes. The
events view remains an explicit empty state until a verified event source is
added. Future controls are represented only as a read-only navigation
destination.

## Read-only boundary

M03 has no buttons, services, or commands for restarting miners, changing
pools, updating firmware, switching smart plugs, or controlling energy
equipment. Future policy contracts remain documentation only and require a
separate verified safety and authorization design.


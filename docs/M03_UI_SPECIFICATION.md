# M03 UI specification

## Surfaces

- **Navigation:** `Bitcoin Mining` opens overview, miners, pools, network,
  energy, and diagnostics views from a horizontal tab strip. The panel also
  dispatches the Home Assistant menu event for companion-app navigation.
- **Lovelace:** `custom:bitcoin-mining-card` supports `overview`, `miner`,
  `pool`, `network`, and `energy`.

The panel and card are independent. Both use the same schema-v1 WebSocket
contract and no provider-specific browser clients. Card selection is configured
with a visible title plus `miner_id` or `pool_id`; invalid IDs produce a
readable unavailable state.

## Interaction and layout

Layouts use Home Assistant CSS custom properties and responsive grids. The
navigation remains touch-friendly and horizontally scrollable on narrow
screens. The card supports compact mode. The panel and card offer
Recorder-backed history windows of 1, 4, or 24 hours, 7 days, or an extended
range.

Status is expressed with text and a quality badge, not color alone. Unknown,
unavailable, stale, estimated, and invalid values are visually distinct from
numeric zero. Inputs retain visible focus, SVG charts have accessible labels,
and tables can scroll without forcing the page to overflow.

## History

Miner charts use Home Assistant's native `history-graph` cards for hashrate and
temperature/hardware entities. Pool, network, and energy history use the same
native cards, so Recorder rendering, units, zooming, and entity formatting
remain owned by Home Assistant.

Charts display Recorder observations for entities explicitly allow-listed by
the backend. The frontend does not generate points, interpolate unavailable
data, or maintain a second history database. Clicking a rendered entity value
opens the native Home Assistant More info dialog.

Historical event markers are not generated from ordinary sensor changes. The
events view remains an explicit empty state until a verified event source is
added. Future controls are represented only as a read-only navigation
destination.

## Read-only boundary

M03 has no buttons, services, or commands for restarting miners, changing
pools, updating firmware, switching smart plugs, or controlling energy
equipment. Future policy contracts remain documentation only and require a
separate verified safety and authorization design.


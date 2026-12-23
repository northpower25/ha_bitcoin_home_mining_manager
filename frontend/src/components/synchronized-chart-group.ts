import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import type { DashboardSnapshot, Language, Miner, TimeWindow } from "../contracts";
import type { HistoryPoint, HistorySeries } from "../history";
import type { HomeAssistant } from "../ha-types";
import { entityUnit, formatEntityValue } from "../formatter";
import { ChartSyncController } from "../services/chart-sync-controller";
import { sharedStyles } from "../styles";

interface ChartSeries {
  key: string;
  label: string;
  unit: string;
  color: string;
  axis: "left" | "right";
  points: HistoryPoint[];
}

interface Marker {
  timestamp: number;
  title: string;
}

const WIDTH = 760;
const HEIGHT = 230;
const LEFT = 48;
const RIGHT = 44;
const TOP = 12;
const BOTTOM = 30;

export class SynchronizedChartGroup extends LitElement {
  public miner?: Miner;
  public snapshot?: DashboardSnapshot;
  public history: HistorySeries = {};
  public language: Language = "en";
  public timeWindow: TimeWindow | "6h" = "24h";
  public markers: Marker[] = [];
  public hass?: HomeAssistant;
  private sync = new ChartSyncController();
  private readonly hiddenSeries = new Set<string>();
  private drag:
    | { clientX: number; pan: boolean; svg: SVGSVGElement }
    | undefined;

  public static properties = {
    miner: { attribute: false },
    snapshot: { attribute: false },
    history: { attribute: false },
    language: { attribute: false },
    timeWindow: { attribute: false },
    markers: { attribute: false },
    hass: { attribute: false },
  };

  public static styles = [
    sharedStyles,
    css`
      .group {
        display: grid;
        gap: 16px;
      }
      .chart-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }
      .chart-card {
        min-width: 0;
      }
      .series {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 14px;
        margin-bottom: 8px;
      }
      .series label,
      .actions {
        align-items: center;
        display: flex;
        gap: 5px;
      }
      .series label {
        font-size: 0.78rem;
      }
      .swatch {
        border-radius: 2px;
        display: inline-block;
        height: 3px;
        width: 13px;
      }
      svg {
        cursor: crosshair;
        display: block;
        height: 230px;
        touch-action: pan-y;
        width: 100%;
      }
      .grid-line {
        stroke: var(--divider-color);
        stroke-width: 1;
        vector-effect: non-scaling-stroke;
      }
      .axis-label {
        fill: var(--secondary-text-color);
        font-size: 10px;
      }
      .series-path {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 2.25;
        vector-effect: non-scaling-stroke;
      }
      .cursor,
      .marker {
        stroke-width: 1.25;
        vector-effect: non-scaling-stroke;
      }
      .cursor {
        stroke: var(--primary-text-color);
        stroke-dasharray: 3 4;
      }
      .marker {
        stroke: var(--warning-color);
        stroke-dasharray: 4 4;
      }
      .detail {
        min-height: 1.2em;
      }
      button {
        background: var(--secondary-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        color: var(--primary-text-color);
        cursor: pointer;
        font: inherit;
        padding: 7px 10px;
      }
      button:focus-visible,
      svg:focus-visible,
      input:focus-visible {
        outline: 2px solid var(--accent-color, var(--primary-color));
        outline-offset: 2px;
      }
      @media (max-width: 1000px) {
        .chart-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("timeWindow")) this.sync = new ChartSyncController();
  }

  protected render() {
    const language = this.language;
    const all = this.series();
    const points = all
      .flatMap((series) => series.points)
      .map((point) => point.timestamp)
      .filter(Number.isFinite);
    if (points.length === 0) {
      return html`<section class="surface">
        <h2>${language === "de" ? "Synchronisierte Verläufe" : "Synchronized history"}</h2>
        <p class="muted" role="status">
          ${language === "de"
            ? "Keine Recorder-Daten für die freigegebenen Entitäten im gewählten Zeitraum."
            : "No recorder data for the allow-listed entities in the selected period."}
        </p>
      </section>`;
    }
    const minimum = Math.min(...points);
    const maximum = Math.max(...points);
    const padding = minimum === maximum ? 30 * 60 * 1000 : 0;
    this.sync.setExtent(minimum - padding, maximum + padding);
    const viewport = this.sync.getViewport();
    if (!viewport) return nothing;
    const groups = [
      {
        title: language === "de" ? "Hashrate" : "Hashrate",
        series: all.filter((item) =>
          ["hashrate", "pool_hashrate"].includes(item.key),
        ),
      },
      {
        title:
          language === "de"
            ? "Temperatur und Hardware"
            : "Temperature and hardware",
        series: all.filter((item) =>
          ["chip_temperature", "vr_temperature", "power"].includes(item.key),
        ),
      },
      {
        title: language === "de" ? "Effizienz" : "Efficiency",
        series: all.filter((item) => item.key === "efficiency"),
      },
    ].filter((group) => group.series.length > 0);
    return html`<section class="group">
      <div class="actions">
        <button type="button" @click=${() => this.reset()}>
          ${language === "de" ? "Zoom zurücksetzen" : "Reset zoom"}
        </button>
        <span class="muted">
          ${language === "de"
            ? "Ziehen: Zoom · Alt+Ziehen: Verschieben · Pfeiltasten: Cursor"
            : "Drag: zoom · Alt+drag: pan · Arrow keys: cursor"}
        </span>
      </div>
      <div class="chart-grid">
        ${groups.map((group) => this.chart(group.title, group.series, viewport))}
      </div>
    </section>`;
  }

  private series(): ChartSeries[] {
    const entities = this.miner?.history_entities ?? {};
    const current: ChartSeries[] = [];
    const add = (
      key: string,
      label: string,
      unit: string,
      color: string,
      axis: ChartSeries["axis"] = "left",
    ) => {
      const entityId = entities[key];
      if (!entityId) return;
      current.push({
        key,
        label,
        unit,
        color,
        axis,
        points: this.history[entityId] ?? [],
      });
    };
    add(
      "hashrate",
      this.language === "de" ? "Lokale Hashrate" : "Local hashrate",
      entityUnit(this.hass, this.miner?.history_entities?.hashrate) ?? "H/s",
      "var(--purple-color, #b18aff)",
    );
    add(
      "power",
      this.language === "de" ? "Leistung" : "Power",
      "W",
      "var(--orange-color, #ffb35b)",
      "right",
    );
    add(
      "chip_temperature",
      this.language === "de" ? "ASIC-Temperatur" : "ASIC temperature",
      "°C",
      "var(--cyan-color, #4bd6dd)",
    );
    add(
      "vr_temperature",
      this.language === "de" ? "VR-Temperatur" : "VR temperature",
      "°C",
      "var(--warning-color, #ffb35b)",
    );
    add(
      "efficiency",
      this.language === "de" ? "Effizienz" : "Efficiency",
      "J/TH",
      "var(--success-color, #6be3aa)",
    );
    const hashrateEntity = entities.hashrate;
    const powerEntity = entities.power;
    if (hashrateEntity && powerEntity) {
      const hashrateUnit = entityUnit(this.hass, hashrateEntity) ?? "H/s";
      const hashrateFactor =
        {
          "H/s": 1,
          "kH/s": 1_000,
          "MH/s": 1_000_000,
          "GH/s": 1_000_000_000,
          "TH/s": 1_000_000_000_000,
          "PH/s": 1_000_000_000_000_000,
          "EH/s": 1_000_000_000_000_000_000,
        }[hashrateUnit] ?? 1;
      const power = new Map(
        (this.history[powerEntity] ?? []).map((point) => [
          point.timestamp,
          point.value,
        ]),
      );
      const efficiencyPoints = (this.history[hashrateEntity] ?? [])
        .map((point) => {
          const powerValue = power.get(point.timestamp);
          const value =
            point.value !== null &&
            point.value > 0 &&
            powerValue !== undefined &&
            powerValue !== null
              ? (powerValue * 1_000_000_000_000) /
                (point.value * hashrateFactor)
              : null;
          return { timestamp: point.timestamp, value };
        })
        .filter((point) => point.value !== null);
      if (
        efficiencyPoints.length > 0 &&
        !current.some((item) => item.key === "efficiency")
      ) {
        current.push({
          key: "efficiency",
          label:
            this.language === "de"
              ? "Effizienz (berechnet)"
              : "Efficiency (calculated)",
          unit: "J/TH",
          color: "var(--success-color, #6be3aa)",
          axis: "left",
          points: efficiencyPoints,
        });
      }
    }
    return current;
  }

  private chart(
    title: string,
    series: ChartSeries[],
    viewport: readonly [number, number],
  ): TemplateResult {
    const visible = series
      .map((item) => ({
        ...item,
        points: item.points.filter(
          (point) =>
            point.timestamp >= viewport[0] && point.timestamp <= viewport[1],
        ),
      }));
    const values = (axis: "left" | "right") =>
      visible
        .filter((item) => !this.hiddenSeries.has(item.key) && item.axis === axis)
        .flatMap((item) =>
          item.points.flatMap((point) =>
            point.value !== null && Number.isFinite(point.value)
              ? [point.value]
              : [],
          ),
        );
    const scale = (axis: "left" | "right"): readonly [number, number] => {
      const data = values(axis);
      if (data.length === 0) return [0, 1];
      let minimum = Math.min(...data);
      let maximum = Math.max(...data);
      if (minimum === maximum) {
        minimum -= Math.abs(minimum || 1) * 0.1;
        maximum += Math.abs(maximum || 1) * 0.1;
      }
      const padding = (maximum - minimum) * 0.1;
      return [minimum - padding, maximum + padding];
    };
    const axes = { left: scale("left"), right: scale("right") };
    const x = (timestamp: number) =>
      LEFT +
      ((timestamp - viewport[0]) / (viewport[1] - viewport[0])) *
        (WIDTH - LEFT - RIGHT);
    const y = (value: number, axis: ChartSeries["axis"]) =>
      TOP +
      ((axes[axis][1] - value) / (axes[axis][1] - axes[axis][0])) *
        (HEIGHT - TOP - BOTTOM);
    return html`<section class="surface chart-card">
      <h2>${title}</h2>
      <div class="series" role="group" aria-label=${title}>
        ${series.map(
          (item) => html`<label>
            <input
              type="checkbox"
              .checked=${!this.hiddenSeries.has(item.key)}
              @change=${() => {
                if (this.hiddenSeries.has(item.key)) this.hiddenSeries.delete(item.key);
                else this.hiddenSeries.add(item.key);
                this.requestUpdate();
              }}
            />
            <span class="swatch" style=${`background:${item.color}`}></span>
            ${item.label} (${item.unit})
          </label>`,
        )}
      </div>
      <svg
        viewBox=${`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        tabindex="0"
        aria-label=${`${title}, ${this.timeWindow}`}
        @pointerdown=${(event: PointerEvent) =>
          this.pointerDown(event, event.currentTarget as SVGSVGElement)}
        @pointermove=${(event: PointerEvent) => this.pointerMove(event)}
        @pointerup=${(event: PointerEvent) => this.pointerUp(event)}
        @dblclick=${() => this.reset()}
        @keydown=${(event: KeyboardEvent) => this.keyDown(event)}
      >
        ${Array.from({ length: 5 }, (_, index) => {
          const lineY = TOP + (index * (HEIGHT - TOP - BOTTOM)) / 4;
          const leftValue = axes.left[1] - (index * (axes.left[1] - axes.left[0])) / 4;
          return html`<line
              class="grid-line"
              x1=${LEFT}
              x2=${WIDTH - RIGHT}
              y1=${lineY}
              y2=${lineY}
            ></line>
            <text class="axis-label" x=${LEFT - 5} y=${lineY + 3} text-anchor="end">
              ${leftValue.toFixed(1)}
            </text>`;
        })}
        ${Array.from({ length: 4 }, (_, index) => {
          const timestamp =
            viewport[0] + (index * (viewport[1] - viewport[0])) / 3;
          return html`<text
            class="axis-label"
            x=${x(timestamp)}
            y=${HEIGHT - 8}
            text-anchor="middle"
          >
            ${this.formatTime(timestamp)}
          </text>`;
        })}
        ${visible
          .filter((item) => !this.hiddenSeries.has(item.key))
          .map(
            (item) => html`<path
              class="series-path"
              stroke=${item.color}
              style=${`stroke:${item.color}`}
              d=${this.path(item.points, x, (value) => y(value, item.axis))}
            ></path>
            ${item.points.map((point) =>
              point.value === null
                ? nothing
                : html`<circle
                    class="series-point"
                    cx=${x(point.timestamp)}
                    cy=${y(point.value, item.axis)}
                    r="1.75"
                    fill=${item.color}
                    style=${`fill:${item.color}`}
                  ></circle>`,
            )}`,
          )}
        ${series.some((item) => item.axis === "right")
          ? Array.from({ length: 5 }, (_, index) => {
              const lineY = TOP + (index * (HEIGHT - TOP - BOTTOM)) / 4;
              const value =
                axes.right[1] - (index * (axes.right[1] - axes.right[0])) / 4;
              return html`<text
                class="axis-label"
                x=${WIDTH - RIGHT + 5}
                y=${lineY + 3}
              >
                ${value.toFixed(1)}
              </text>`;
            })
          : nothing}
        ${this.markers
          .filter(
            (marker) =>
              marker.timestamp >= viewport[0] && marker.timestamp <= viewport[1],
          )
          .map(
            (marker) => html`<line
                class="marker"
                x1=${x(marker.timestamp)}
                x2=${x(marker.timestamp)}
                y1=${TOP}
                y2=${HEIGHT - BOTTOM}
              ><title>${marker.title}</title></line>`,
          )}
        ${this.sync.cursor !== null
          ? html`<line
              class="cursor"
              x1=${x(this.sync.cursor)}
              x2=${x(this.sync.cursor)}
              y1=${TOP}
              y2=${HEIGHT - BOTTOM}
            ></line>`
          : nothing}
      </svg>
      <p class="muted detail" aria-live="polite">
        ${this.describe(series)}
      </p>
    </section>`;
  }

  private path(
    points: HistoryPoint[],
    x: (timestamp: number) => number,
    y: (value: number) => number,
  ): string {
    let path = "";
    let started = false;
    for (const point of points) {
      if (point.value === null) {
        started = false;
        continue;
      }
      const pathX = x(point.timestamp);
      const pathY = y(point.value);
      if (!Number.isFinite(pathX) || !Number.isFinite(pathY)) {
        started = false;
        continue;
      }
      path += `${started ? "L" : "M"}${pathX.toFixed(2)},${pathY.toFixed(2)} `;
      started = true;
    }
    return path;
  }

  private describe(series: ChartSeries[]): string {
    const cursor = this.sync.cursor;
    if (cursor === null) {
      return this.language === "de"
        ? "Cursor im Diagramm bewegen oder antippen."
        : "Move or tap within the chart to inspect the shared cursor.";
    }
    const values = series
      .filter((item) => !this.hiddenSeries.has(item.key))
      .map((item) => {
        const point = item.points.reduce<HistoryPoint | undefined>(
          (closest, candidate) =>
            !closest ||
            Math.abs(candidate.timestamp - cursor) <
              Math.abs(closest.timestamp - cursor)
              ? candidate
              : closest,
          undefined,
        );
        return point?.value === null || point === undefined
          ? `${item.label}: —`
          : `${item.label}: ${formatEntityValue(
              this.hass,
              this.miner?.history_entities?.[item.key],
              { value: point.value, unit: item.unit },
              this.language,
              2,
              false,
            )}`;
      });
    return `${new Date(cursor).toISOString()} · ${values.join(" | ")}`;
  }

  private pointerDown(event: PointerEvent, svg: SVGSVGElement): void {
    svg.setPointerCapture(event.pointerId);
    this.drag = { clientX: event.clientX, pan: event.altKey, svg };
  }

  private pointerMove(event: PointerEvent): void {
    const svg = event.currentTarget as SVGSVGElement;
    this.sync.cursor = this.timestampAt(svg, event.clientX);
    this.requestUpdate();
  }

  private pointerUp(event: PointerEvent): void {
    const drag = this.drag;
    this.drag = undefined;
    if (!drag) return;
    const from = this.ratioAt(drag.svg, drag.clientX);
    const to = this.ratioAt(drag.svg, event.clientX);
    if (Math.abs(to - from) < 0.015) {
      this.sync.cursor = this.timestampAt(drag.svg, event.clientX);
    } else if (drag.pan) {
      this.sync.pan(from, to);
    } else {
      this.sync.zoom(from, to);
    }
    this.requestUpdate();
  }

  private keyDown(event: KeyboardEvent): void {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const viewport = this.sync.getViewport();
    if (!viewport) return;
    const step = (viewport[1] - viewport[0]) / 100;
    const current = this.sync.cursor ?? viewport[1];
    this.sync.cursor = Math.max(
      viewport[0],
      Math.min(
        viewport[1],
        current + (event.key === "ArrowRight" ? step : -step),
      ),
    );
    event.preventDefault();
    this.requestUpdate();
  }

  private reset(): void {
    this.sync.reset();
    this.requestUpdate();
  }

  private ratioAt(svg: SVGSVGElement, clientX: number): number {
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / rect.width) * WIDTH;
    return Math.max(
      0,
      Math.min(1, (viewX - LEFT) / (WIDTH - LEFT - RIGHT)),
    );
  }

  private timestampAt(svg: SVGSVGElement, clientX: number): number | null {
    const viewport = this.sync.getViewport();
    if (!viewport) return null;
    return viewport[0] + this.ratioAt(svg, clientX) * (viewport[1] - viewport[0]);
  }

  private formatTime(timestamp: number): string {
    return new Intl.DateTimeFormat(
      this.language === "de" ? "de-DE" : "en-US",
      {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      },
    ).format(timestamp);
  }
}

if (!customElements.get("synchronized-chart-group")) {
  customElements.define("synchronized-chart-group", SynchronizedChartGroup);
}

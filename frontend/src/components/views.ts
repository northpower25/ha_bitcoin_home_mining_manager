import { html, nothing, type TemplateResult } from "lit";
import type {
  DashboardSection,
  DashboardSnapshot,
  Language,
  Miner,
  Pool,
} from "../contracts";
import { displayValue, formatDateTime, formatNumber, formatText } from "../formatter";
import { qualityClass, qualityLabel } from "../quality";
import { translations } from "../translations";
import type { HistorySeries } from "../history";

export interface DashboardViewOptions {
  minerId?: string;
  poolId?: string;
  compact?: boolean;
  charts?: boolean;
  timeWindow?: "1h" | "6h" | "24h" | "7d";
  history?: HistorySeries;
}

const metric = (
  label: string,
  value: unknown,
  language: Language,
  unit?: string,
): TemplateResult => {
  const quality =
    typeof value === "object" && value !== null && "quality" in value
      ? value.quality
      : undefined;
  return html`<section class="surface metric">
    <div class="label">${label}</div>
    <div class="value">${formatNumber(value, language, unit)}</div>
    ${quality
      ? html`<span class="badge ${qualityClass(quality)}">
          ${qualityLabel(quality, language)}
        </span>`
      : nothing}
  </section>`;
};

const missing = (language: Language, detail = false): TemplateResult =>
  html`<p class="muted">
    ${detail
      ? language === "de"
        ? "Das gewählte Element ist nicht verfügbar."
        : "The selected item is unavailable."
      : translations(language).noData}
  </p>`;

const historyChart = (
  source: Record<string, unknown>,
  history: HistorySeries | undefined,
  language: Language,
  timeWindow: string | undefined,
): TemplateResult | typeof nothing => {
  const entities =
    source.history_entities &&
    typeof source.history_entities === "object" &&
    !Array.isArray(source.history_entities)
      ? (source.history_entities as Record<string, unknown>)
      : {};
  const series = Object.entries(entities)
    .map(([metric, entityId]) => ({
      metric,
      points:
        typeof entityId === "string" ? (history?.[entityId] ?? []) : [],
    }))
    .filter((item) => item.points.some((point) => point.value !== null));
  if (series.length === 0) {
    return html`<section class="surface history">
      <h2>${translations(language).chartLabel} (${timeWindow ?? "24h"})</h2>
      <p class="muted">
        ${language === "de"
          ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten."
          : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>`;
  }
  return html`<section class="surface history">
    <h2>
      ${translations(language).chartLabel} (${timeWindow ?? "24h"})
    </h2>
    ${series.map(({ metric, points }) => {
      const values = points.flatMap((point) =>
        point.value === null ? [] : [point.value],
      );
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min || 1;
      const firstTime = points[0]?.timestamp ?? 0;
      const timeRange = (points.at(-1)?.timestamp ?? firstTime) - firstTime || 1;
      return html`<figure>
        <figcaption>${metric.replaceAll("_", " ")}</figcaption>
        <svg
          viewBox="0 0 600 140"
          role="img"
          aria-label=${`${metric}, ${points.length} ${language === "de" ? "Messpunkte" : "samples"}`}
        >
          ${points.map(
            (point) => point.value === null
              ? nothing
              : html`<circle
                  cx=${((point.timestamp - firstTime) / timeRange) * 580 + 10}
                  cy=${125 - ((point.value - min) / range) * 105}
                  r="2.5"
                ></circle>`,
          )}
        </svg>
        <p class="muted">
          ${formatNumber(min, language)} – ${formatNumber(max, language)}
        </p>
      </figure>`;
    })}
  </section>`;
};

const overview = (
  snapshot: DashboardSnapshot,
  language: Language,
  options: DashboardViewOptions,
): TemplateResult => {
  const t = translations(language);
  const fleet = snapshot.fleet;
  return html`
    <div class="grid">
      ${metric(t.miners, fleet.total ?? fleet.miner_count ?? null, language)}
      ${metric(t.online, fleet.online ?? fleet.online_count ?? null, language)}
      ${metric(t.hashrate, fleet.hashrate_hs ?? fleet.hashrate, language, "H/s")}
      ${metric(t.power, fleet.power_w ?? fleet.power, language, "W")}
      ${metric(
        t.efficiency,
        fleet.efficiency_j_per_th ?? fleet.efficiency,
        language,
        "J/TH",
      )}
    </div>
    ${options.charts
      ? historyChart(
          snapshot.miners[0] ?? {},
          options.history,
          language,
          options.timeWindow,
        )
      : nothing}
  `;
};

const minerLabel = (miner: Miner, language: Language): string =>
  formatText(
    miner.name ??
      ([miner.manufacturer, miner.model].filter(Boolean).join(" ") || miner.miner_id),
    language,
  );

const minerList = (miners: Miner[], language: Language): TemplateResult => {
  const t = translations(language);
  if (miners.length === 0) return missing(language);
  return html`<div class="table-wrap surface">
    <table>
      <thead>
        <tr>
          <th>${t.miners}</th>
          <th>${t.status}</th>
          <th>${t.hashrate}</th>
          <th>${t.power}</th>
        </tr>
      </thead>
      <tbody>
        ${miners.map(
          (miner) => html`<tr>
            <td>${minerLabel(miner, language)}</td>
            <td>
              <span
                class="badge ${qualityClass(miner.connection_state ?? miner.status)}"
              >${qualityLabel(miner.connection_state ?? miner.status, language)}</span>
            </td>
            <td>${formatNumber(
              miner.measurements?.hashrate ?? miner.hashrate,
              language,
            )}</td>
            <td>${formatNumber(
              miner.measurements?.power ?? miner.power,
              language,
            )}</td>
          </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
};

const minerDetail = (
  miners: Miner[],
  language: Language,
  minerId?: string,
  options: DashboardViewOptions = {},
): TemplateResult => {
  if (!minerId) return minerList(miners, language);
  const miner = miners.find((item) => item.miner_id === minerId);
  if (!miner) return missing(language, true);
  const fields = [
    ["Manufacturer / Hersteller", miner.manufacturer],
    ["Model / Modell", miner.model],
    ["Firmware", miner.firmware_version],
    ["Connection / Verbindung", miner.connection_state],
    ["Observed / Beobachtet", miner.observed_at],
  ] as const;
  const measurements = Object.entries(miner.measurements ?? {});
  const counters = Object.entries(miner.counters ?? {});
  return html`
    <section class="surface">
      <h2>${minerLabel(miner, language)}</h2>
      <span class="badge ${miner.available ? "available" : "unavailable"}">
        ${qualityLabel(miner.available ? "available" : "unavailable", language)}
      </span>
    </section>
    <div class="grid">
      ${fields
        .filter(([, value]) => value !== undefined && value !== null)
        .map(
          ([label, value]) => html`<section class="surface">
            <div class="label">${label}</div>
            <div class="value">
              ${typeof value === "string" && value.includes("T")
                ? formatDateTime(value, language)
                : displayValue("", value, language)}
            </div>
          </section>`,
        )}
      ${measurements.map(
        ([key, value]) =>
          html`<section class="surface">
            <div class="label">${key.replaceAll("_", " ")}</div>
            <div class="value">${formatNumber(value, language)}</div>
          </section>`,
      )}
      ${counters.map(
        ([key, value]) =>
          html`<section class="surface">
            <div class="label">${key.replaceAll("_", " ")}</div>
            <div class="value">${displayValue(key, value, language)}</div>
          </section>`,
      )}
    </div>
    ${options.charts
      ? historyChart(
        miner,
          options.history,
          language,
          options.timeWindow,
        )
      : nothing}
  `;
};

const poolCard = (pool: Pool, language: Language): TemplateResult => html`
  <section class="surface">
    <h2>${formatText(pool.name ?? pool.pool_id, language)}</h2>
    <span class="badge ${qualityClass(pool.available ? "available" : "unavailable")}">
      ${qualityLabel(pool.available ? "available" : "unavailable", language)}
    </span>
    <dl>
      <dt class="label">${translations(language).hashrate}</dt>
      <dd>${displayValue("hashrate", pool.hashrate, language)}</dd>
      <dt class="label">${language === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>${displayValue("network_share", pool.network_share, language)}</dd>
      <dt class="label">${language === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>${displayValue("blocks_24h", pool.blocks_24h, language)}</dd>
      <dt class="label">${language === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>${displayValue("blocks_7d", pool.blocks_7d, language)}</dd>
    </dl>
    ${pool.account
      ? html`<section class="account">
          <h3>${language === "de" ? "Account" : "Account"}</h3>
          <div>${displayValue("account", pool.account, language)}</div>
        </section>`
      : nothing}
  </section>
`;

const poolView = (
  pools: Pool[],
  language: Language,
  poolId?: string,
  options: DashboardViewOptions = {},
): TemplateResult => {
  if (pools.length === 0) return missing(language);
  if (poolId) {
    const selected = pools.find((item) => item.pool_id === poolId);
    return selected
      ? html`${poolCard(selected, language)}
          ${options.charts
            ? historyChart(
                selected,
                options.history,
                language,
                options.timeWindow,
              )
            : nothing}`
      : missing(language, true);
  }
  return html`<div class="grid">${pools.map((pool) => poolCard(pool, language))}</div>
    ${options.charts
      ? historyChart(
          pools[0] ?? {},
          options.history,
          language,
          options.timeWindow,
        )
      : nothing}`;
};

type StructuredRecord = Record<string, unknown>;

const recordsOf = (
  data: StructuredRecord | StructuredRecord[],
): StructuredRecord[] => (Array.isArray(data) ? data : [data]);

const networkView = (
  data: StructuredRecord | StructuredRecord[],
  language: Language,
  options: DashboardViewOptions = {},
): TemplateResult => {
  const records = recordsOf(data);
  if (records.length === 0) return missing(language);
  return html`<div class="grid">
    ${records.flatMap((record) => [
      metric(
        language === "de" ? "Blockhöhe" : "Block height",
        record.block_height,
        language,
      ),
      metric("Hashrate", record.hashrate_hs, language, "H/s"),
      metric("Difficulty", record.difficulty, language),
      metric(
        language === "de" ? "Mempool-Größe" : "Mempool size",
        record.mempool_size,
        language,
      ),
      metric(
        language === "de" ? "Transaktionen" : "Transactions",
        record.transaction_count,
        language,
      ),
      html`<section class="surface">
        <h2>${language === "de" ? "Preise" : "Prices"}</h2>
        <div>${displayValue("prices", record.prices, language)}</div>
      </section>`,
      html`<section class="surface">
        <h2>${language === "de" ? "Gebühren" : "Fees"}</h2>
        <div>${displayValue("fees", record.fees, language)}</div>
      </section>`,
      html`<section class="surface">
        <h2>${language === "de" ? "Anpassung" : "Retarget"}</h2>
        <div>${displayValue(
          "difficulty_adjustment",
          record.difficulty_adjustment,
          language,
        )}</div>
        <div>${displayValue("remaining_blocks", record.remaining_blocks, language)}</div>
        <div>${displayValue("retarget_progress", record.retarget_progress, language)}</div>
        <div>${displayValue("estimated_retarget", record.estimated_retarget, language)}</div>
      </section>`,
    ])}
    ${options.charts
      ? historyChart(
          records[0] ?? {},
          options.history,
          language,
          options.timeWindow,
        )
      : nothing}
  </div>`;
};

const energyView = (
  data: StructuredRecord | StructuredRecord[],
  language: Language,
  options: DashboardViewOptions = {},
): TemplateResult => {
  const records = recordsOf(data);
  if (records.length === 0) return missing(language);
  return html`<div class="grid">
    ${records.map(
      (record) => html`<section class="surface">
        <h2>${formatText(record.name, language)}</h2>
        <span class="badge ${qualityClass(record.quality ?? record.available)}">
          ${qualityLabel(record.quality ?? record.available, language)}
        </span>
        <dl>
          <dt class="label">${language === "de" ? "Tarif" : "Tariff"}</dt>
          <dd>${displayValue("tariff_type", record.tariff_type, language)}</dd>
          <dt class="label">${language === "de" ? "Preis pro kWh" : "Price per kWh"}</dt>
          <dd>${displayValue(
            "price_per_kwh",
            record.price_per_kwh,
            language,
          )}</dd>
          <dt class="label">${language === "de" ? "Währung" : "Currency"}</dt>
          <dd>${displayValue("currency", record.currency, language)}</dd>
          <dt class="label">${language === "de" ? "Gültig von" : "Valid from"}</dt>
          <dd>${displayValue("price_valid_from", record.price_valid_from, language)}</dd>
          <dt class="label">${language === "de" ? "Gültig bis" : "Valid to"}</dt>
          <dd>${displayValue("price_valid_to", record.price_valid_to, language)}</dd>
          <dt class="label">${language === "de" ? "Zugewiesene Miner" : "Assigned miners"}</dt>
          <dd>${displayValue(
            "assigned_miner_count",
            record.assigned_miner_count,
            language,
          )}</dd>
        </dl>
      </section>`,
    )}
    ${options.charts
      ? historyChart(
          records[0] ?? {},
          options.history,
          language,
          options.timeWindow,
        )
      : nothing}
  </div>`;
};

const diagnostics = (
  snapshot: DashboardSnapshot,
  language: Language,
): TemplateResult => html`<div class="grid">
  ${metric(
    language === "de" ? "Schema" : "Schema",
    snapshot.schema_version,
    language,
  )}
  <section class="surface">
    <div class="label">${language === "de" ? "Generiert" : "Generated"}</div>
    <div class="value">${formatDateTime(snapshot.generated_at, language)}</div>
  </section>
  <section class="surface">
    <div class="label">${language === "de" ? "Fähigkeiten" : "Capabilities"}</div>
    <div>${displayValue("capabilities", snapshot.capabilities, language)}</div>
  </section>
  <section class="surface">
    <div class="label">${language === "de" ? "Modus" : "Mode"}</div>
    <div class="value">
      ${translations(language).readOnly}
    </div>
  </section>
</div>`;

export const dashboardView = (
  section: DashboardSection,
  snapshot: DashboardSnapshot,
  language: Language,
  options: DashboardViewOptions = {},
): TemplateResult => {
  switch (section) {
    case "miner":
      if (snapshot.capabilities.miners !== true) return missing(language);
      return minerDetail(snapshot.miners, language, options.minerId, options);
    case "pool":
      if (snapshot.capabilities.pools !== true) return missing(language);
      return poolView(snapshot.pools, language, options.poolId, options);
    case "network":
      if (snapshot.capabilities.network !== true) return missing(language);
      return networkView(snapshot.network, language, options);
    case "energy":
      if (snapshot.capabilities.energy !== true) return missing(language);
      return energyView(snapshot.energy, language, options);
    case "diagnostics":
      return diagnostics(snapshot, language);
    default:
      return overview(snapshot, language, options);
  }
};

export const snapshotTimestamp = (
  snapshot: DashboardSnapshot,
  language: Language,
): string => formatDateTime(snapshot.generated_at, language);

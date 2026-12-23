import { html, nothing, type TemplateResult } from "lit";
import type {
  DashboardSection,
  DashboardSnapshot,
  Language,
  Miner,
  Pool,
  TimeWindow,
} from "../contracts";
import {
  displayValue,
  formatDateTime,
  formatEntityValue,
  formatNumber,
  formatText,
} from "../formatter";
import { qualityClass, qualityLabel } from "../quality";
import { translations } from "../translations";
import type { HomeAssistant } from "../ha-types";
import "./history-graph";

export interface DashboardViewOptions {
  minerId?: string;
  poolId?: string;
  compact?: boolean;
  charts?: boolean;
  timeWindow?: TimeWindow | "6h";
  hass?: HomeAssistant;
}

const historyHours = (timeWindow: TimeWindow | "6h"): number =>
  ({
    "1h": 1,
    "4h": 4,
    "6h": 6,
    "24h": 24,
    "7d": 168,
    all: 8760,
  })[timeWindow];

const synchronizedHistory = (
  miner: Miner | undefined,
  language: Language,
  timeWindow: TimeWindow | "6h",
  hass?: HomeAssistant,
): TemplateResult => {
  const entities = miner?.history_entities ?? {};
  const groups = [
    {
      title: language === "de" ? "Hashrate" : "Hashrate",
      keys: ["hashrate"],
      labels: {
        hashrate: language === "de" ? "Hashrate" : "Hashrate",
      },
    },
    {
      title: language === "de" ? "Leistung" : "Power",
      keys: ["power"],
      labels: {
        power: language === "de" ? "Leistung" : "Power",
      },
    },
    {
      title: language === "de" ? "Temperatur" : "Temperature",
      keys: ["chip_temperature", "vr_temperature"],
      labels: {
        chip_temperature: language === "de" ? "ASIC" : "ASIC",
        vr_temperature: "VR",
      },
    },
  ]
    .map((group) => ({
      ...group,
      entityIds: group.keys.flatMap((key) =>
        entities[key] ? [entities[key]] : [],
      ),
      entityLabels: Object.fromEntries(
        group.keys.flatMap((key) =>
          entities[key]
            ? [[
                entities[key],
                (group.labels as unknown as Record<string, string>)[key],
              ]]
            : [],
        ),
      ),
    }))
    .filter((group) => group.entityIds.length > 0);
  if (groups.length === 0) {
    return html`<section class="surface history">
      <h2>${translations(language).chartLabel} (${timeWindow})</h2>
      <p class="muted">
        ${language === "de"
          ? "Verlauf nicht verfügbar: Keine Recorder-Daten für freigegebene Entitäten."
          : "History unavailable: no recorder data for allow-listed entities."}
      </p>
    </section>`;
  }
  return html`<div class="history-grid">
    ${groups.map(
      (group) => html`<mining-history-graph
        .entityIds=${group.entityIds}
        .entityLabels=${group.entityLabels}
        .hours=${historyHours(timeWindow)}
        .title=${group.title}
        .hass=${hass}
      ></mining-history-graph>`,
    )}
  </div>`;
};

const metric = (
  label: string,
  value: unknown,
  language: Language,
  unit?: string,
  entityId?: string,
  hass?: HomeAssistant,
): TemplateResult => {
  const quality =
    typeof value === "object" && value !== null && "quality" in value
      ? value.quality
      : undefined;
  return html`<section class="surface metric">
    <div class="label">${label}</div>
    <div class="value">
      ${entityMetricValue(
        value,
        language,
        unit,
        entityId,
        hass,
      )}
    </div>
    ${quality
      ? html`<span class="badge ${qualityClass(quality)}">
          ${qualityLabel(quality, language)}
        </span>`
      : nothing}
  </section>`;
};

const entityMetricValue = (
  value: unknown,
  language: Language,
  unit?: string,
  entityId?: string,
  hass?: HomeAssistant,
): TemplateResult | string => {
  if (!entityId) return formatNumber(value, language, unit);
  return html`<button
    type="button"
    class="entity-value"
    @click=${(event: Event) => showMoreInfo(event, entityId)}
  >
    ${formatEntityValue(hass, entityId, value, language)}
  </button>`;
};

const showMoreInfo = (event: Event, entityId: string): void => {
  event.stopPropagation();
  (event.currentTarget as HTMLElement).dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId },
      bubbles: true,
      composed: true,
    }),
  );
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
  language: Language,
  timeWindow: string | undefined,
  hass?: HomeAssistant,
): TemplateResult | typeof nothing => {
  const entities =
    source.history_entities &&
    typeof source.history_entities === "object" &&
    !Array.isArray(source.history_entities)
      ? (source.history_entities as Record<string, unknown>)
      : {};
  const series = Object.entries(entities).filter(
    (item): item is [string, string] => typeof item[1] === "string",
  );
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
  return html`<div class="history-grid">
    ${series.map(
      ([metric, entityId]) => html`<mining-history-graph
        .entityIds=${[entityId]}
        .entityLabels=${{
          [entityId]: metric.replaceAll("_", " "),
        }}
        .hours=${historyHours((timeWindow ?? "24h") as TimeWindow | "6h")}
        .title=${metric.replaceAll("_", " ")}
        .hass=${hass}
      ></mining-history-graph>`,
    )}
  </div>`;
};

const overview = (
  snapshot: DashboardSnapshot,
  language: Language,
  options: DashboardViewOptions,
): TemplateResult => {
  const t = translations(language);
  const fleet = snapshot.fleet;
  const selected =
    snapshot.miners.find((miner) => miner.miner_id === options.minerId) ??
    snapshot.miners[0];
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
    ${snapshot.alerts?.length
      ? html`<section class="surface">
          <h2>${language === "de" ? "Aktuelle Hinweise" : "Current warnings"}</h2>
          <ul>
            ${snapshot.alerts.map(
              (alert) => html`<li>
                <strong>${alert.severity}</strong>: ${alert.message}
              </li>`,
            )}
          </ul>
        </section>`
      : nothing}
    ${snapshot.miners.length
      ? html`<div class="grid">
          ${snapshot.miners.map(
            (miner) => html`<section class="surface miner-card">
              <button
                type="button"
                class="miner-select value"
                @click=${(event: Event) =>
                  (event.currentTarget as HTMLElement).dispatchEvent(
                    new CustomEvent("miner-change", {
                      detail: miner.miner_id,
                      bubbles: true,
                      composed: true,
                    }),
                  )}
              >
                ${minerLabel(miner, language)}
              </button>
              <span
                class="badge ${qualityClass(
                  miner.connection_state ?? miner.quality,
                )}"
              >
                ${qualityLabel(
                  miner.connection_state ?? miner.quality,
                  language,
                )}
              </span>
              <span>
                ${entityMetricValue(
                  miner.measurements?.hashrate ?? miner.hashrate,
                  language,
                  "H/s",
                  miner.history_entities?.hashrate,
                  options.hass,
                )}
              </span>
            </section>`,
          )}
        </div>`
      : nothing}
    ${options.charts
      ? synchronizedHistory(
          selected,
          language,
          options.timeWindow ?? "24h",
          options.hass,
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

const minerList = (
  miners: Miner[],
  language: Language,
  hass?: HomeAssistant,
): TemplateResult => {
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
            <td>
              ${entityMetricValue(
                miner.measurements?.hashrate ?? miner.hashrate,
                language,
                undefined,
                miner.history_entities?.hashrate,
                hass,
              )}
            </td>
            <td>
              ${entityMetricValue(
                miner.measurements?.power ?? miner.power,
                language,
                undefined,
                miner.history_entities?.power,
                hass,
              )}
            </td>
          </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
};

const minerDetail = (
  snapshot: DashboardSnapshot,
  language: Language,
  minerId?: string,
  options: DashboardViewOptions = {},
): TemplateResult => {
  const miners = snapshot.miners;
  if (!minerId) return minerList(miners, language, options.hass);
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
  return html`<div class="miner-workspace">
    <div class="miner-tiles" role="list" aria-label=${language === "de"
      ? "Miner auswählen"
      : "Select miner"}>
      ${miners.map((item) =>
        minerTile(item, item.miner_id === minerId, language, options.hass),
      )}
    </div>
    <div class="miner-content">
      <section class="surface miner-heading">
        <h2>${minerLabel(miner, language)}</h2>
        <span class="badge ${miner.available ? "available" : "unavailable"}">
          ${qualityLabel(miner.available ? "available" : "unavailable", language)}
        </span>
      </section>
      ${options.charts
        ? synchronizedHistory(
            miner,
            language,
            options.timeWindow ?? "24h",
            options.hass,
          )
        : nothing}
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
              <div class="value">
                ${entityMetricValue(
                  value,
                  language,
                  undefined,
                  miner.history_entities?.[key],
                  options.hass,
                )}
              </div>
            </section>`,
        )}
        ${counters.map(
          ([key, value]) =>
            html`<section class="surface">
              <div class="label">${key.replaceAll("_", " ")}</div>
              <div class="value">
                ${entityMetricValue(
                  value,
                  language,
                  undefined,
                  miner.history_entities?.[key],
                  options.hass,
                )}
              </div>
            </section>`,
        )}
      </div>
    </div>
  </div>`;
};

const minerTile = (
  miner: Miner,
  selected: boolean,
  language: Language,
  hass?: HomeAssistant,
): TemplateResult => {
  const summary = [
    {
      label: language === "de" ? "Hashrate" : "Hashrate",
      value: miner.measurements?.hashrate ?? miner.hashrate,
    },
    {
      label: language === "de" ? "ASIC-Temp." : "ASIC temp.",
      value: miner.measurements?.chip_temperature,
    },
    {
      label: language === "de" ? "Leistung" : "Power",
      value: miner.measurements?.power ?? miner.power,
    },
    {
      label: language === "de" ? "Effizienz" : "Efficiency",
      value: miner.measurements?.efficiency_j_th,
    },
  ];
  const entities = [
    miner.history_entities?.hashrate,
    miner.history_entities?.chip_temperature,
    miner.history_entities?.power,
    undefined,
  ];
  return html`<section
    class="surface miner-tile ${selected ? "selected" : ""}"
    role="listitem"
  >
    <button
      type="button"
      class="miner-tile-select"
      aria-pressed=${selected}
      @click=${(event: Event) =>
        (event.currentTarget as HTMLElement).dispatchEvent(
          new CustomEvent("miner-change", {
            detail: miner.miner_id,
            bubbles: true,
            composed: true,
          }),
        )}
    >
      <span>${minerLabel(miner, language)}</span>
      ${!miner.available
        ? html`<span
            class="miner-warning"
            aria-label=${language === "de" ? "Miner hat ein Problem" : "Miner has a problem"}
            title=${language === "de" ? "Miner hat ein Problem" : "Miner has a problem"}
            >⚠</span
          >`
        : nothing}
      <span class="badge ${qualityClass(miner.connection_state ?? miner.quality)}">
        ${qualityLabel(miner.connection_state ?? miner.quality, language)}
      </span>
    </button>
    <div class="miner-tile-values">
      ${summary.map(
        (item, index) => html`<span
          ><span class="label">${item.label}</span>${entityMetricValue(
            item.value,
            language,
            index === 0 ? "H/s" : undefined,
            entities[index],
            hass,
          )}</span
        >`,
      )}
    </div>
  </section>`;
};

const poolCard = (
  pool: Pool,
  language: Language,
  miners: Miner[],
  hass?: HomeAssistant,
): TemplateResult => {
  const account = pool.account as
    | {
        workers?: Array<Record<string, unknown>>;
        hashrates?: Array<Record<string, unknown>>;
        worker_count?: number;
      }
    | null
    | undefined;
  return html`
  <section class="surface">
    <h2>${formatText(pool.name ?? pool.pool_id, language)}</h2>
    <span class="badge ${qualityClass(pool.available ? "available" : "unavailable")}">
      ${qualityLabel(pool.available ? "available" : "unavailable", language)}
    </span>
    <dl>
      <dt class="label">${translations(language).hashrate}</dt>
      <dd>
        ${entityMetricValue(
          pool.hashrate,
          language,
          undefined,
          pool.history_entities?.hashrate,
          hass,
        )}
      </dd>
      <dt class="label">${language === "de" ? "Netzwerkanteil" : "Network share"}</dt>
      <dd>
        ${entityMetricValue(
          pool.network_share,
          language,
          undefined,
          pool.history_entities?.network_share,
          hass,
        )}
      </dd>
      <dt class="label">${language === "de" ? "Blöcke (24h)" : "Blocks (24h)"}</dt>
      <dd>
        ${entityMetricValue(
          pool.blocks_24h,
          language,
          undefined,
          pool.history_entities?.blocks_24h,
          hass,
        )}
      </dd>
      <dt class="label">${language === "de" ? "Blöcke (7d)" : "Blocks (7d)"}</dt>
      <dd>
        ${entityMetricValue(
          pool.blocks_7d,
          language,
          undefined,
          pool.history_entities?.blocks_7d,
          hass,
        )}
      </dd>
    </dl>
    ${account
      ? html`<section class="account">
          <h3>${language === "de" ? "Worker-Vergleich" : "Worker comparison"}</h3>
          <p class="muted">
            ${language === "de"
              ? "Pool- und lokale Werte können unterschiedliche Mittelungsfenster haben."
              : "Pool and local values may use different averaging windows."}
          </p>
          ${account.workers?.length
            ? html`<ul>
                ${account.workers.map((worker) => {
                  const miner = miners.find(
                    (item) => item.miner_id === worker.miner_id,
                  );
                  const workerHashrates = worker.hashrates as
                    | Array<Record<string, unknown>>
                    | undefined;
                  return html`<li>
                    <strong>${formatText(
                      worker.worker_id ?? worker.miner_id,
                      language,
                    )}</strong>
                    ·
                    ${language === "de" ? "Zuordnung:" : "Mapping:"}
                    ${formatText(worker.mapping_status, language)}
                    <br />
                    ${language === "de" ? "Lokal:" : "Local:"}
                    ${entityMetricValue(
                      miner?.measurements?.hashrate,
                      language,
                      undefined,
                      miner?.history_entities?.hashrate,
                      hass,
                    )}
                    · ${language === "de" ? "Pool-Fenster:" : "Pool windows:"}
                    ${workerHashrates
                      ?.map((measurement) =>
                        formatNumber(measurement, language),
                      )
                      .join(", ")}
                    <br />
                    ${language === "de" ? "Letzter Share:" : "Last share:"}
                    ${displayValue(
                      "last_share_at",
                      worker.last_share_at,
                      language,
                    )}
                  </li>`;
                })}
              </ul>`
            : html`<p class="muted">
                ${language === "de"
                  ? "Keine verifizierten Worker-Daten verfügbar."
                  : "No verified worker data is available."}
              </p>`}
        </section>`
      : nothing}
  </section>
`;
};

const poolView = (
  snapshot: DashboardSnapshot,
  language: Language,
  poolId?: string,
  options: DashboardViewOptions = {},
): TemplateResult => {
  const pools = snapshot.pools;
  if (pools.length === 0) return missing(language);
  if (poolId) {
    const selected = pools.find((item) => item.pool_id === poolId);
    return selected
      ? html`${poolCard(selected, language, snapshot.miners, options.hass)}
          ${options.charts
            ? historyChart(
                selected,
                language,
                options.timeWindow,
                options.hass,
              )
            : nothing}`
      : missing(language, true);
  }
  return html`<div class="grid">${pools.map((pool) =>
      poolCard(pool, language, snapshot.miners, options.hass),
    )}</div>
    ${options.charts
      ? historyChart(
          pools[0] ?? {},
          language,
          options.timeWindow,
          options.hass,
        )
      : nothing}`;
};

type StructuredRecord = Record<string, unknown>;

const recordsOf = (
  data: StructuredRecord | StructuredRecord[],
): StructuredRecord[] => (Array.isArray(data) ? data : [data]);

const historyEntityId = (
  record: StructuredRecord,
  key: string,
): string | undefined => {
  const entities = record.history_entities;
  if (
    typeof entities !== "object" ||
    entities === null ||
    Array.isArray(entities)
  )
    return undefined;
  const entityId = (entities as Record<string, unknown>)[key];
  return typeof entityId === "string" ? entityId : undefined;
};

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
        undefined,
        historyEntityId(record, "block_height"),
        options.hass,
      ),
      metric(
        "Hashrate",
        record.hashrate_hs,
        language,
        "H/s",
        historyEntityId(record, "network_hashrate"),
        options.hass,
      ),
      metric(
        "Difficulty",
        record.difficulty,
        language,
        undefined,
        historyEntityId(record, "network_difficulty"),
        options.hass,
      ),
      metric(
        language === "de" ? "Mempool-Größe" : "Mempool size",
        record.mempool_size,
        language,
        undefined,
        historyEntityId(record, "mempool_size"),
        options.hass,
      ),
      metric(
        language === "de" ? "Transaktionen" : "Transactions",
        record.transaction_count,
        language,
        undefined,
        historyEntityId(record, "mempool_tx_count"),
        options.hass,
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
          language,
          options.timeWindow,
          options.hass,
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
          <dd>
            ${entityMetricValue(
              record.price_per_kwh,
              language,
              undefined,
              historyEntityId(record, "price_per_kwh"),
              options.hass,
            )}
          </dd>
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
          <dt class="label">${language === "de" ? "Intervallenergie" : "Interval energy"}</dt>
          <dd>${displayValue(
            "interval_energy_kwh",
            record.interval_energy_kwh,
            language,
          )}</dd>
          <dt class="label">${language === "de" ? "Intervallkosten" : "Interval cost"}</dt>
          <dd>${displayValue(
            "interval_cost",
            record.interval_cost,
            language,
          )}</dd>
          <dt class="label">${language === "de" ? "Kumulierte Kosten" : "Cumulative cost"}</dt>
          <dd>${displayValue(
            "cumulative_cost",
            record.cumulative_cost,
            language,
          )}</dd>
        </dl>
        ${record.is_forecast === true
          ? html`<span class="badge unknown">
              ${language === "de" ? "Prognose" : "Forecast"}
            </span>`
          : nothing}
        <p class="muted">
          ${language === "de"
            ? "Fehlende Kosten werden nicht im Frontend berechnet; M04 bleibt die fachliche Quelle."
            : "Missing costs are not calculated in the frontend; M04 remains the authoritative source."}
        </p>
      </section>`,
    )}
    ${options.charts
      ? historyChart(
          records[0] ?? {},
          language,
          options.timeWindow,
          options.hass,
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

const eventsView = (
  snapshot: DashboardSnapshot,
  language: Language,
): TemplateResult => html`<section class="surface">
  <h2>${language === "de" ? "Ereignis-Timeline" : "Event timeline"}</h2>
  <p class="muted">
    ${language === "de"
      ? "Historische Ereignisse sind noch von keiner verifizierten Datenquelle verfügbar. Aktuelle Zustandswarnungen bleiben davon getrennt."
      : "No verified data source currently provides historical events. Current state warnings remain separate."}
  </p>
  ${snapshot.alerts?.length
    ? html`<h3>${language === "de" ? "Aktuelle Warnungen" : "Current warnings"}</h3>
        <ul>
          ${snapshot.alerts.map(
            (alert) => html`<li>${alert.message} (${alert.section})</li>`,
          )}
        </ul>`
    : nothing}
</section>`;

const controlView = (language: Language): TemplateResult => html`<section class="surface">
  <h2>${language === "de" ? "Zukünftige Steuerung" : "Future control"}</h2>
  <p class="muted">
    ${language === "de"
      ? "M03 ist ausschließlich lesend. Es sind keine Steueraktionen verfügbar."
      : "M03 is read-only. No control actions are available."}
  </p>
</section>`;

export const dashboardView = (
  section: DashboardSection,
  snapshot: DashboardSnapshot,
  language: Language,
  options: DashboardViewOptions = {},
): TemplateResult => {
  switch (section) {
    case "miner":
      if (snapshot.capabilities.miners !== true) return missing(language);
      return minerDetail(snapshot, language, options.minerId, options);
    case "pool":
      if (snapshot.capabilities.pools !== true) return missing(language);
      return poolView(snapshot, language, options.poolId, options);
    case "network":
      if (snapshot.capabilities.network !== true) return missing(language);
      return networkView(snapshot.network, language, options);
    case "energy":
      if (snapshot.capabilities.energy !== true) return missing(language);
      return energyView(snapshot.energy, language, options);
    case "events":
      return eventsView(snapshot, language);
    case "control":
      return controlView(language);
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

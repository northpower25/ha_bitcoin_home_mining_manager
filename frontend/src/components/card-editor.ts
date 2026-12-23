import { LitElement, css, html, nothing } from "lit";
import { lovelaceViews } from "../card-config";
import type { DashboardSnapshot } from "../contracts";
import type { HomeAssistant, LovelaceCardConfig } from "../ha-types";
import { MiningWebSocketClient } from "../ws-client";

const minerLabel = (miner: DashboardSnapshot["miners"][number]): string => {
  const identity = [miner.manufacturer, miner.model].filter(Boolean).join(" ");
  return miner.name ?? (identity.length > 0 ? identity : miner.miner_id);
};

export class MiningCardEditor extends LitElement {
  public config: LovelaceCardConfig = { type: "custom:bitcoin-mining-card" };
  public hass?: HomeAssistant;
  private snapshot?: DashboardSnapshot;
  private loadError = false;
  private connection?: HomeAssistant["connection"];

  public static properties = {
    config: { attribute: false },
    hass: { attribute: false },
    snapshot: { state: true },
    loadError: { state: true },
  };

  public static styles = css`
    .fields {
      display: grid;
      gap: 12px;
      padding: 8px 0;
    }
    label {
      color: var(--secondary-text-color);
      display: grid;
      font-size: 0.85rem;
      gap: 4px;
    }
    label.toggle {
      align-items: center;
      display: flex;
      flex-direction: row;
      gap: 8px;
    }
    input,
    select {
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 4px;
      color: var(--primary-text-color);
      font: inherit;
      padding: 8px;
    }
    .hint {
      color: var(--secondary-text-color);
      font-size: 0.8rem;
      margin: 0;
    }
  `;

  public setConfig(config: LovelaceCardConfig): void {
    this.config = { ...config, view: config.view ?? "overview" };
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (
      changed.has("hass") &&
      this.hass &&
      this.connection !== this.hass.connection
    ) {
      this.connection = this.hass.connection;
      void this.loadSnapshot();
    }
  }

  private async loadSnapshot(): Promise<void> {
    if (!this.hass) return;
    this.loadError = false;
    try {
      this.snapshot = await new MiningWebSocketClient(
        this.hass.connection,
      ).getSnapshot();
    } catch {
      this.loadError = true;
    }
  }

  private updateConfig(changes: Partial<LovelaceCardConfig>): void {
    this.config = { ...this.config, ...changes };
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this.config },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private changeView(view: string): void {
    if (!lovelaceViews.includes(view as (typeof lovelaceViews)[number])) return;
    const next: Partial<LovelaceCardConfig> = {
      view: view as LovelaceCardConfig["view"],
    };
    if (view === "miner") {
      next.miner_id = this.snapshot?.miners[0]?.miner_id;
      next.pool_id = undefined;
    } else if (view === "pool") {
      next.pool_id = this.snapshot?.pools[0]?.pool_id;
      next.miner_id = undefined;
    } else {
      next.miner_id = undefined;
      next.pool_id = undefined;
    }
    this.updateConfig(next);
  }

  protected render() {
    const view = this.config.view ?? "overview";
    return html`<div class="fields">
      <label
        >${"Title / Titel"}<input
          .value=${this.config.title ?? ""}
          @change=${(event: Event) =>
            this.updateConfig({
              title: (event.target as HTMLInputElement).value || undefined,
            })}
      /></label>
      <label
        >${"View / Ansicht"}<select
          .value=${view}
          @change=${(event: Event) =>
            this.changeView((event.target as HTMLSelectElement).value)}
        >
          <option value="overview">Overview / Übersicht</option>
          <option value="miner">Miner detail / Miner-Detail</option>
          <option value="pool">Pool detail / Pool-Detail</option>
          <option value="network">Network / Netzwerk</option>
          <option value="energy">Energy / Energie</option>
        </select></label
      >
      ${view === "miner"
        ? html`<label>
            ${"Miner selection / Miner-Auswahl"}
            <select
              .value=${this.config.miner_id ?? ""}
              @change=${(event: Event) =>
                this.updateConfig({
                  miner_id: (event.target as HTMLSelectElement).value,
                })}
            >
              <option value="">${"Select a miner / Miner wählen"}</option>
              ${(this.snapshot?.miners ?? []).map(
                (miner) =>
                  html`<option value=${miner.miner_id}>
                    ${minerLabel(miner)}
                  </option>`,
              )}
            </select>
          </label>`
        : view === "pool"
          ? html`<label>
              ${"Pool selection / Pool-Auswahl"}
              <select
                .value=${this.config.pool_id ?? ""}
                @change=${(event: Event) =>
                  this.updateConfig({
                    pool_id: (event.target as HTMLSelectElement).value,
                  })}
              >
                <option value="">${"Select a pool / Pool wählen"}</option>
                ${(this.snapshot?.pools ?? []).map(
                  (pool) =>
                    html`<option value=${pool.pool_id}>
                      ${pool.name ?? pool.pool_id}
                    </option>`,
                )}
              </select>
            </label>`
          : nothing}
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.compact ?? false}
          @change=${(event: Event) =>
            this.updateConfig({
              compact: (event.target as HTMLInputElement).checked,
            })}
        />
        ${"Compact layout / Kompakte Ansicht"}
      </label>
      <label class="toggle">
        <input
          type="checkbox"
          .checked=${this.config.charts ?? false}
          @change=${(event: Event) =>
            this.updateConfig({
              charts: (event.target as HTMLInputElement).checked,
            })}
        />
        ${"Show charts / Diagramme anzeigen"}
      </label>
      <label>
        ${"History time window / Zeitfenster"}
        <select
          .value=${this.config.time_window ?? "24h"}
          @change=${(event: Event) =>
            this.updateConfig({
              time_window: (event.target as HTMLSelectElement)
                .value as LovelaceCardConfig["time_window"],
            })}
        >
          <option value="1h">1 hour / 1 Stunde</option>
          <option value="4h">4 hours / 4 Stunden</option>
          <option value="24h">24 hours / 24 Stunden</option>
          <option value="7d">7 days / 7 Tage</option>
          <option value="all">All available / Alle verfügbaren</option>
        </select>
      </label>
      ${this.loadError
        ? html`<p class="hint">
            ${"Selections unavailable; enter a snapshot-backed setup / Auswahl vorübergehend nicht verfügbar"}
          </p>`
        : nothing}
    </div>`;
  }
}

if (!customElements.get("bitcoin-mining-card-editor")) {
  customElements.define("bitcoin-mining-card-editor", MiningCardEditor);
}

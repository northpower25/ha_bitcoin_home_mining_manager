import { LitElement, css, html } from "lit";
import type { DashboardSnapshot } from "../contracts";
import type { HomeAssistant, LovelaceCardConfig } from "../ha-types";
import { validateCardConfig } from "../card-config";
import { DashboardStore } from "../store";
import { historyEntityIds, type HistorySeries } from "../history";
import { sharedStyles } from "../styles";
import { languageFor, translations } from "../translations";
import { MiningWebSocketClient } from "../ws-client";
import { dashboardView } from "./views";

export class MiningManagerCard extends LitElement {
  public hass?: HomeAssistant;
  private config: LovelaceCardConfig = { type: "custom:bitcoin-mining-card" };
  private readonly store = new DashboardStore();
  private unsubscribeStore?: () => void;
  private unsubscribeSocket?: () => void;
  private connection?: HomeAssistant["connection"];
  private connectionGeneration = 0;
  private client?: MiningWebSocketClient;
  private history: HistorySeries = {};
  private historyKey = "";
  private historyRefreshedAt = 0;
  private historyGeneration = 0;

  public static properties = { hass: { attribute: false } };
  public static styles = [
    sharedStyles,
    css`
      ha-card {
        display: grid;
        gap: 16px;
        padding: 16px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .readonly {
        color: var(--secondary-text-color);
        font-size: 0.75rem;
      }
      .compact .grid {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      }
    `,
  ];

  public static async getConfigElement(): Promise<HTMLElement> {
    await import("./card-editor");
    return document.createElement("bitcoin-mining-card-editor");
  }

  public static getStubConfig(): LovelaceCardConfig {
    return {
      type: "custom:bitcoin-mining-card",
      view: "overview",
      compact: false,
      charts: false,
      time_window: "24h",
    };
  }

  public setConfig(config: LovelaceCardConfig): void {
    this.config = validateCardConfig(config);
  }

  public getCardSize(): number {
    return 3;
  }

  public connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribeStore = this.store.subscribe(() => this.requestUpdate());
  }

  public disconnectedCallback(): void {
    super.disconnectedCallback();
    this.connectionGeneration += 1;
    this.unsubscribeStore?.();
    this.unsubscribeSocket?.();
    this.unsubscribeStore = undefined;
    this.unsubscribeSocket = undefined;
    this.client = undefined;
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (!changed.has("hass") || !this.hass || this.connection === this.hass.connection) return;
    this.connection = this.hass.connection;
    this.unsubscribeSocket?.();
    this.store.begin();
    void this.connect();
  }

  private async connect(): Promise<void> {
    if (!this.hass) return;
    const generation = ++this.connectionGeneration;
    const connection = this.hass.connection;
    try {
      const client = new MiningWebSocketClient(connection);
      this.client = client;
      const snapshot = await client.getSnapshot();
      if (generation !== this.connectionGeneration) {
        return;
      }
      this.accept(snapshot);
      const unsubscribe = await client.subscribe((next) => this.accept(next));
      if (generation !== this.connectionGeneration) {
        unsubscribe();
        return;
      }
      this.unsubscribeSocket = unsubscribe;
    } catch (error) {
      if (generation === this.connectionGeneration) this.store.fail(error);
    }
  }

  private accept(snapshot: DashboardSnapshot): void {
    this.store.replace(snapshot);
    void this.loadHistory(snapshot);
  }

  private async loadHistory(snapshot: DashboardSnapshot): Promise<void> {
    const entities = historyEntityIds(snapshot);
    const timeWindow = this.config.time_window ?? "24h";
    const key = `${timeWindow}:${Object.values(entities).join("|")}`;
    if (
      !this.client ||
      (key === this.historyKey && Date.now() - this.historyRefreshedAt < 60_000)
    )
      return;
    const generation = ++this.historyGeneration;
    this.historyKey = key;
    this.historyRefreshedAt = Date.now();
    try {
      this.history = await this.client.getHistory(
        Object.values(entities),
        timeWindow,
      );
      if (generation !== this.historyGeneration) return;
      this.requestUpdate();
    } catch {
      if (generation !== this.historyGeneration) return;
      this.history = {};
      this.requestUpdate();
    }
  }

  protected render() {
    const language = languageFor(this.hass?.language);
    const t = translations(language);
    const state = this.store.get();
    const view = this.config.view ?? "overview";
    return html`<ha-card>
      <header>
        <h2>${this.config.title ?? t.title}</h2>
        <span class="readonly">${t.readOnly}</span>
      </header>
      ${state.error
        ? html`<p class="error" role="alert">${t.noConnection}: ${state.error}</p>`
        : state.loading || !state.snapshot
          ? html`<p class="muted" role="status">${t.loading}</p>`
          : html`<div class=${this.config.compact ? "compact" : ""}>
              ${dashboardView(view, state.snapshot, language, {
                minerId: this.config.miner_id,
                poolId: this.config.pool_id,
                compact: this.config.compact,
                charts: this.config.charts,
                timeWindow: this.config.time_window,
                history: this.history,
                hass: this.hass,
              })}
            </div>`}
    </ha-card>`;
  }
}

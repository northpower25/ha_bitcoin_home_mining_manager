import { LitElement, css, html, nothing } from "lit";
import type {
  DashboardSection,
  DashboardSnapshot,
  Language,
  TimeWindow,
} from "../contracts";
import type { HomeAssistant } from "../ha-types";
import { DashboardStore } from "../store";
import { historyEntityIds, type HistorySeries } from "../history";
import { languageFor, sectionTitle, translations } from "../translations";
import { MiningWebSocketClient } from "../ws-client";
import { sharedStyles } from "../styles";
import { dashboardView, snapshotTimestamp } from "./views";
import "./sidebar";

export class MiningDashboard extends LitElement {
  public hass?: HomeAssistant;
  private section: DashboardSection = "overview";
  private readonly store = new DashboardStore();
  private unsubscribeStore?: () => void;
  private unsubscribeSocket?: () => void;
  private currentConnection?: HomeAssistant["connection"];
  private connectionGeneration = 0;
  private client?: MiningWebSocketClient;
  private history: HistorySeries = {};
  private historyKey = "";
  private historyError = false;
  private historyGeneration = 0;
  private historyRefreshedAt = 0;
  private selectedMiner = "";
  private timeWindow: TimeWindow = "24h";

  public static properties = {
    hass: { attribute: false },
    section: { state: true },
  };

  public static styles = [
    sharedStyles,
    css`
      .shell {
        display: grid;
        grid-template-columns: 180px minmax(0, 1fr);
        min-height: 100vh;
      }
      aside {
        border-right: 1px solid var(--divider-color);
        background: var(--sidebar-background, var(--primary-background-color));
      }
      main {
        display: grid;
        align-content: start;
        gap: 16px;
        padding: 24px;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
      }
      .menu-toggle {
        align-items: center;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 50%;
        box-shadow: 0 1px 4px rgb(0 0 0 / 20%);
        color: var(--primary-text-color);
        cursor: pointer;
        display: inline-flex;
        font: inherit;
        font-size: 1.4rem;
        height: 40px;
        justify-content: center;
        inset: 12px auto auto 12px;
        padding: 0;
        position: fixed;
        width: 40px;
        z-index: 4;
      }
      .menu-toggle:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
      .menu-toggle svg {
        fill: currentColor;
        height: 24px;
        width: 24px;
      }
      .dashboard-tools {
        align-items: end;
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
      label {
        color: var(--secondary-text-color);
        display: grid;
        font-size: 0.8rem;
        gap: 4px;
      }
      select {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        color: var(--primary-text-color);
        font: inherit;
        min-height: 40px;
        padding: 7px 10px;
      }
      select:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
      .readonly {
        border: 1px solid var(--divider-color);
        border-radius: 999px;
        color: var(--secondary-text-color);
        font-size: 0.75rem;
        padding: 4px 10px;
      }
      @media (max-width: 700px) {
        .shell {
          grid-template-columns: 1fr;
        }
        aside {
          border-bottom: 1px solid var(--divider-color);
          border-right: 0;
        }
        main {
          padding: 16px;
          padding-top: 64px;
        }
        mining-sidebar::part(unused) {
          display: block;
        }
      }
    `,
  ];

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
    this.currentConnection = undefined;
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("hass") && this.hass) void this.connect();
  }

  private async connect(): Promise<void> {
    if (!this.hass || this.hass.connection === this.currentConnection) return;
    const generation = ++this.connectionGeneration;
    const connection = this.hass.connection;
    this.currentConnection = this.hass.connection;
    this.unsubscribeSocket?.();
    this.store.begin();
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
    if (
      !this.selectedMiner ||
      !snapshot.miners.some((miner) => miner.miner_id === this.selectedMiner)
    ) {
      this.selectedMiner = snapshot.miners[0]?.miner_id ?? "";
    }
    void this.loadHistory(snapshot);
  }

  private async loadHistory(snapshot: DashboardSnapshot): Promise<void> {
    const entities = historyEntityIds(snapshot);
    const key = `${this.timeWindow}:${Object.values(entities).join("|")}`;
    if (
      !this.client ||
      (key === this.historyKey && Date.now() - this.historyRefreshedAt < 60_000)
    )
      return;
    const generation = ++this.historyGeneration;
    this.historyKey = key;
    this.historyRefreshedAt = Date.now();
    this.historyError = false;
    try {
      this.history = await this.client.getHistory(
        Object.values(entities),
        this.timeWindow,
      );
      if (generation !== this.historyGeneration) return;
      this.requestUpdate();
    } catch {
      if (generation !== this.historyGeneration) return;
      this.history = {};
      this.historyError = true;
      this.requestUpdate();
    }
  }

  protected render() {
    const language = languageFor(this.hass?.language);
    const t = translations(language);
    const state = this.store.get();
    return html`<div class="shell">
      <aside>
        <mining-sidebar
          .section=${this.section}
          .language=${language}
          @section-change=${(event: CustomEvent<DashboardSection>) =>
            (this.section = event.detail)}
        ></mining-sidebar>
      </aside>
      <button
        type="button"
        class="menu-toggle"
        aria-label=${language === "de" ? "Home-Assistant-Menü öffnen" : "Open Home Assistant menu"}
        title=${language === "de" ? "Home-Assistant-Menü öffnen" : "Open Home Assistant menu"}
        @click=${() => this.toggleMenu()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"></path>
        </svg>
      </button>
      <main
        @miner-change=${(event: CustomEvent<string>) =>
          this.changeMiner(event.detail)}
      >
        <header>
          <div>
            <h1>${t.title}</h1>
            ${state.snapshot
              ? html`<p class="muted">
                  ${t.updated}: ${snapshotTimestamp(state.snapshot, language)}
                </p>`
              : nothing}
          </div>
          <span class="readonly">${t.readOnly}</span>
        </header>
        ${state.snapshot
          ? html`<div class="dashboard-tools" aria-label=${language === "de"
              ? "Dashboard-Auswahl"
              : "Dashboard selection"}>
              <label>
                ${language === "de" ? "Miner" : "Miner"}
                <select
                  .value=${this.selectedMiner}
                  @change=${(event: Event) =>
                    this.changeMiner((event.target as HTMLSelectElement).value)}
                >
                  ${state.snapshot.miners.map(
                    (miner) => html`<option value=${miner.miner_id}>
                      ${miner.manufacturer || miner.model
                        ? [miner.manufacturer, miner.model]
                            .filter(Boolean)
                            .join(" ")
                        : miner.miner_id}
                    </option>`,
                  )}
                </select>
              </label>
              <label>
                ${language === "de" ? "Zeitraum" : "Time range"}
                <select
                  .value=${this.timeWindow}
                  @change=${(event: Event) =>
                    this.changeTimeWindow(
                      (event.target as HTMLSelectElement).value as TimeWindow,
                    )}
                >
                  <option value="1h">1h</option>
                  <option value="4h">4h</option>
                  <option value="24h">24h</option>
                  <option value="7d">${language === "de" ? "7T" : "7d"}</option>
                  <option value="all">${language === "de" ? "Alle" : "All"}</option>
                </select>
              </label>
            </div>`
          : nothing}
        <h2>${sectionTitle(this.section, language)}</h2>
        ${this.historyError
          ? html`<p class="error" role="alert">
              ${language === "de"
                ? "Home-Assistant-Verlauf ist momentan nicht verfügbar."
                : "Home Assistant history is currently unavailable."}
            </p>`
          : nothing}
        ${this.content(state.loading, state.error, state.snapshot, language, t)}
      </main>
    </div>`;
  }

  private content(
    loading: boolean,
    error: string | null,
    snapshot: DashboardSnapshot | null,
    language: Language,
    t: ReturnType<typeof translations>,
  ) {
    if (error) return html`<p class="error" role="alert">${t.noConnection}: ${error}</p>`;
    if (loading || !snapshot) return html`<p class="muted" role="status">${t.loading}</p>`;
    return dashboardView(this.section, snapshot, language, {
      minerId: this.selectedMiner,
      charts: true,
      history: this.history,
      timeWindow: this.timeWindow,
      hass: this.hass,
    });
  }

  private changeMiner(minerId: string): void {
    this.selectedMiner = minerId;
    this.section = this.section === "overview" ? "miner" : this.section;
    this.requestUpdate();
  }

  private changeTimeWindow(timeWindow: TimeWindow): void {
    this.timeWindow = timeWindow;
    const snapshot = this.store.get().snapshot;
    if (snapshot) void this.loadHistory(snapshot);
    this.requestUpdate();
  }

  private toggleMenu(): void {
    this.dispatchEvent(
      new CustomEvent("hass-toggle-menu", {
        bubbles: true,
        composed: true,
      }),
    );
  }
}

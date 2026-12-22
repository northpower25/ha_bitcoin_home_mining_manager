import { LitElement, css, html, nothing } from "lit";
import type { DashboardSection, DashboardSnapshot, Language } from "../contracts";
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
      const client = new MiningWebSocketClient(this.hass.connection);
      this.client = client;
      const snapshot = await client.getSnapshot();
      if (
        !this.isConnected ||
        generation !== this.connectionGeneration ||
        connection !== this.hass?.connection
      ) {
        return;
      }
      this.accept(snapshot);
      const unsubscribe = await client.subscribe((next) => this.accept(next));
      if (
        !this.isConnected ||
        generation !== this.connectionGeneration ||
        connection !== this.hass?.connection
      ) {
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
    const key = Object.values(entities).join("|");
    if (!this.client || key === this.historyKey) return;
    this.historyKey = key;
    try {
      this.history = await this.client.getHistory(Object.values(entities), "24h");
      this.requestUpdate();
    } catch {
      this.history = {};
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
      <main>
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
        <h2>${sectionTitle(this.section, language)}</h2>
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
      charts: true,
      history: this.history,
    });
  }
}

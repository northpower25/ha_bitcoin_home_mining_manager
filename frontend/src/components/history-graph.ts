import { LitElement, css, html } from "lit";
import type { HomeAssistant } from "../ha-types";

interface LovelaceElement extends HTMLElement {
  hass?: HomeAssistant;
  setConfig?(config: Record<string, unknown>): void;
}

export class HistoryGraph extends LitElement {
  public entityIds: string[] = [];
  public entityLabels: Record<string, string> = {};
  public hass?: HomeAssistant;
  public hours = 24;
  public title = "";
  private card?: LovelaceElement;
  private generation = 0;
  private configuredKey = "";

  public static properties = {
    entityIds: { attribute: false },
    entityLabels: { attribute: false },
    hass: { attribute: false },
    hours: { type: Number },
    title: { type: String },
  };

  public static styles = css`
    :host {
      display: block;
      min-width: 0;
    }
    .container {
      min-width: 0;
    }
  `;

  public disconnectedCallback(): void {
    super.disconnectedCallback();
    this.generation += 1;
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    const configKey = JSON.stringify([
      this.entityIds,
      this.entityLabels,
      this.hours,
      this.title,
    ]);
    if (
      ((changed.has("entityIds") ||
        changed.has("entityLabels") ||
        changed.has("hours") ||
        changed.has("title")) &&
        configKey !== this.configuredKey) ||
      (changed.has("hass") && !this.card)
    ) {
      void this.configure();
    } else if (changed.has("hass") && this.card) {
      this.card.hass = this.hass;
    }
  }

  protected render() {
    return html`<div class="container"></div>`;
  }

  private async configure(): Promise<void> {
    if (this.entityIds.length === 0 || !this.hass) return;
    this.configuredKey = JSON.stringify([
      this.entityIds,
      this.entityLabels,
      this.hours,
      this.title,
    ]);
    const generation = ++this.generation;
    const container = this.shadowRoot?.querySelector(".container");
    if (!container) return;
    let card: LovelaceElement | undefined;
    try {
      const helpers = await window.loadCardHelpers?.();
      card = helpers?.createCardElement({
        type: "history-graph",
        entities: this.graphEntities(),
        hours_to_show: this.hours,
        title: this.title,
      });
    } catch {
      // The panel remains usable if Home Assistant cannot create a card.
    }
    card ??= document.createElement("hui-history-graph-card") as LovelaceElement;
    card.setConfig?.({
      type: "history-graph",
      entities: this.graphEntities(),
      hours_to_show: this.hours,
      title: this.title,
    });
    if (generation !== this.generation || !this.isConnected) return;
    card.hass = this.hass;
    container.replaceChildren(card);
    this.card = card;
  }

  private graphEntities():
    | string[]
    | Array<{ entity: string; name?: string }> {
    if (Object.keys(this.entityLabels).length === 0) return this.entityIds;
    return this.entityIds.map((entity) => ({
      entity,
      name: this.entityLabels[entity],
    }));
  }
}

if (!customElements.get("mining-history-graph")) {
  customElements.define("mining-history-graph", HistoryGraph);
}

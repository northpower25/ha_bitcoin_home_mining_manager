// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../src/ha-types";
import { MiningDashboard } from "../src/components/dashboard";
import { MiningManagerCard } from "../src/components/mining-card";
import { MiningCardEditor } from "../src/components/card-editor";
import { HistoryGraph } from "../src/components/history-graph";
import { dashboardSnapshot } from "./fixtures";

if (!customElements.get("test-mining-dashboard")) {
  customElements.define("test-mining-dashboard", MiningDashboard);
}
if (!customElements.get("test-mining-card")) {
  customElements.define("test-mining-card", MiningManagerCard);
}

const settle = async (): Promise<void> => {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const makeHass = (): {
  hass: HomeAssistant;
  unsubscribe: ReturnType<typeof vi.fn>;
  sendMessagePromise: ReturnType<typeof vi.fn>;
} => {
  const unsubscribe = vi.fn();
  const sendMessagePromise = vi.fn().mockResolvedValue(dashboardSnapshot);
  return {
    unsubscribe,
    sendMessagePromise,
    hass: {
      language: "en",
      states: {},
      connection: {
        sendMessagePromise,
        subscribeMessage: vi.fn().mockResolvedValue(unsubscribe),
      },
    },
  };
};

afterEach(() => {
  document.body.replaceChildren();
  window.loadCardHelpers = undefined;
});

describe("dashboard component", () => {
  it("loads through HA WebSocket and exposes diagnostics navigation", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const dashboard = document.createElement(
      "test-mining-dashboard",
    ) as MiningDashboard;
    dashboard.hass = hass;
    document.body.append(dashboard);
    await dashboard.updateComplete;
    await settle();

    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "bitcoin_home_mining_manager/dashboard/get",
    });
    expect(dashboard.shadowRoot?.textContent).toContain("Mining overview");
    const navigation = dashboard.shadowRoot?.querySelector("mining-sidebar");
    const diagnosticButton = Array.from(
      navigation?.shadowRoot?.querySelectorAll("button") ?? [],
    ).find((button) => button.textContent?.includes("Diagnostics"));
    expect(diagnosticButton).toBeDefined();

    diagnosticButton?.click();
    await dashboard.updateComplete;
    expect(dashboard.shadowRoot?.textContent).toContain("Read-only");
    expect(dashboard.shadowRoot?.textContent).toContain("Capabilities");
  });

  it("places miner history above values and opens entities through more-info", async () => {
    const { hass } = makeHass();
    hass.language = "de";
    hass.states["sensor.synthetic_hashrate"] = {
      state: "2.5",
      attributes: { unit_of_measurement: "GH/s" },
    };
    const snapshot = structuredClone(dashboardSnapshot);
    snapshot.miners[0]!.history_entities = {
      hashrate: "sensor.synthetic_hashrate",
    };
    hass.connection.sendMessagePromise = vi.fn().mockResolvedValue(snapshot);
    const dashboard = document.createElement(
      "test-mining-dashboard",
    ) as MiningDashboard;
    dashboard.hass = hass;
    const moreInfo = vi.fn();
    dashboard.addEventListener("hass-more-info", moreInfo);
    document.body.append(dashboard);
    await dashboard.updateComplete;
    await settle();

    const navigation = dashboard.shadowRoot?.querySelector("mining-sidebar");
    Array.from(navigation?.shadowRoot?.querySelectorAll("button") ?? [])
      .find((button) => button.textContent?.includes("Miner"))
      ?.click();
    await dashboard.updateComplete;

    const history = dashboard.shadowRoot?.querySelector(".history-grid");
    const values = dashboard.shadowRoot?.querySelector(".grid");
    if (!history || !values) throw new Error("miner detail not rendered");
    expect(
      history.compareDocumentPosition(values) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const entityButton =
      dashboard.shadowRoot?.querySelector<HTMLButtonElement>(".entity-value");
    expect(entityButton?.textContent).toContain("GH/s");
    entityButton?.click();
    expect(moreInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: { entityId: "sensor.synthetic_hashrate" },
      }),
    );
  });

  it("uses each entity's unit for overview values and keeps more-info working", async () => {
    const { hass } = makeHass();
    hass.language = "de";
    hass.states["sensor.synthetic_hashrate"] = {
      state: "2.5",
      attributes: { unit_of_measurement: "GH/s", display_precision: 2 },
    };
    const snapshot = structuredClone(dashboardSnapshot);
    snapshot.miners[0]!.measurements = {
      hashrate: { value: 2_500_000_000, unit: "H/s", quality: "valid" },
    };
    snapshot.miners[0]!.history_entities = {
      hashrate: "sensor.synthetic_hashrate",
    };
    hass.connection.sendMessagePromise = vi.fn().mockResolvedValue(snapshot);
    const dashboard = document.createElement(
      "test-mining-dashboard",
    ) as MiningDashboard;
    dashboard.hass = hass;
    const moreInfo = vi.fn();
    dashboard.addEventListener("hass-more-info", moreInfo);
    document.body.append(dashboard);
    await dashboard.updateComplete;
    await settle();

    const value = dashboard.shadowRoot?.querySelector<HTMLButtonElement>(
      ".miner-card .entity-value",
    );
    expect(value?.textContent?.trim()).toBe("2,5 GH/s");
    value?.click();
    expect(moreInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: { entityId: "sensor.synthetic_hashrate" },
      }),
    );
  });

  it("uses miner tiles to select the chart and detail content", async () => {
    const { hass } = makeHass();
    const snapshot = structuredClone(dashboardSnapshot);
    for (const [index, miner] of snapshot.miners.entries()) {
      miner.history_entities = {
        hashrate: `sensor.miner_${index + 1}_hashrate`,
      };
    }
    hass.connection.sendMessagePromise = vi.fn().mockResolvedValue(snapshot);
    const createCardElement = vi.fn(() => document.createElement("div"));
    window.loadCardHelpers = vi.fn().mockResolvedValue({ createCardElement });
    const dashboard = document.createElement(
      "test-mining-dashboard",
    ) as MiningDashboard;
    dashboard.hass = hass;
    document.body.append(dashboard);
    await dashboard.updateComplete;
    await settle();

    const navigation = dashboard.shadowRoot?.querySelector("mining-sidebar");
    Array.from(navigation?.shadowRoot?.querySelectorAll("button") ?? [])
      .find((button) => button.textContent?.includes("Miner"))
      ?.click();
    await dashboard.updateComplete;
    await settle();

    const secondTile = Array.from(
      dashboard.shadowRoot?.querySelectorAll<HTMLButtonElement>(
        ".miner-tile-select",
      ) ?? [],
    ).find((button) => button.textContent?.includes("Synthetic 2"));
    secondTile?.click();
    await dashboard.updateComplete;
    await settle();

    expect(secondTile?.getAttribute("aria-pressed")).toBe("true");
    expect(secondTile?.querySelector(".miner-warning")).not.toBeNull();
    expect(secondTile?.closest(".miner-tile")?.textContent).toContain("Hashrate");
    expect(
      dashboard.shadowRoot?.querySelector(".miner-heading")?.textContent,
    ).toContain("Synthetic 2");
    expect(createCardElement).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entities: [{ entity: "sensor.miner_2_hashrate", name: "Hashrate" }],
      }),
    );
  });

  it("renders native HA history graphs and exposes the HA menu", async () => {
    const createCardElement = vi.fn((config: Record<string, unknown>) => {
      const card = document.createElement("div");
      card.dataset.config = JSON.stringify(config);
      return card;
    });
    window.loadCardHelpers = vi.fn().mockResolvedValue({ createCardElement });
    const chart = new HistoryGraph();
    chart.entityIds = ["sensor.hashrate"];
    chart.entityLabels = { "sensor.hashrate": "Hashrate" };
    chart.hours = 24;
    chart.title = "Hashrate";
    chart.hass = {
      language: "en",
      states: {
        "sensor.hashrate": {
          state: "3.5",
          attributes: { unit_of_measurement: "GH/s" },
        },
      },
      connection: {
        sendMessagePromise: () => Promise.resolve({}),
        subscribeMessage: () => Promise.resolve(() => undefined),
      },
    } as unknown as HomeAssistant;
    document.body.append(chart);
    await chart.updateComplete;
    await settle();

    expect(createCardElement).toHaveBeenCalledWith({
      type: "history-graph",
      entities: [{ entity: "sensor.hashrate", name: "Hashrate" }],
      hours_to_show: 24,
      title: "Hashrate",
    });
    expect(chart.shadowRoot?.querySelector(".container > div")).not.toBeNull();

    const originalCard = chart.shadowRoot?.querySelector(".container > div");
    chart.hass = { ...chart.hass, states: {} };
    await chart.updateComplete;
    await settle();
    expect(chart.shadowRoot?.querySelector(".container > div")).toBe(
      originalCard,
    );
    expect(createCardElement).toHaveBeenCalledOnce();

    const dashboard = document.createElement(
      "test-mining-dashboard",
    ) as MiningDashboard;
    const { hass } = makeHass();
    dashboard.hass = hass;
    const menu = vi.fn();
    dashboard.addEventListener("hass-toggle-menu", menu);
    document.body.append(dashboard);
    await dashboard.updateComplete;
    dashboard.shadowRoot?.querySelector<HTMLButtonElement>(".menu-toggle")?.click();
    expect(menu).toHaveBeenCalledOnce();
    expect(menu.mock.calls[0]?.[0]).toMatchObject({
      bubbles: true,
      composed: true,
    });
    expect(
      dashboard.shadowRoot?.querySelector(".menu-toggle")?.getAttribute("aria-label"),
    ).toContain("Open Home Assistant menu");
    expect(
      dashboard.shadowRoot?.querySelector(".menu-toggle svg"),
    ).not.toBeNull();
  });

  it("uses native HA history graphs for provider history", async () => {
    const { hass } = makeHass();
    const createCardElement = vi.fn((config: Record<string, unknown>) => {
      const card = document.createElement("div");
      card.dataset.config = JSON.stringify(config);
      return card;
    });
    window.loadCardHelpers = vi.fn().mockResolvedValue({ createCardElement });
    const snapshot = structuredClone(dashboardSnapshot);
    snapshot.pools[0]!.history_entities = {
      hashrate: "sensor.pool_hashrate",
    };
    hass.connection.sendMessagePromise = vi
      .fn()
      .mockImplementation((message: Record<string, unknown>) => {
        if (message.type === "bitcoin_home_mining_manager/dashboard/get") {
          return Promise.resolve(snapshot);
        }
        return Promise.resolve({
          "sensor.pool_hashrate": [
            { state: "2.5", last_updated: "2026-12-22T19:00:00+00:00" },
            { state: "3.5", last_updated: "2026-12-22T20:00:00+00:00" },
          ],
        });
      });
    const card = document.createElement("test-mining-card") as MiningManagerCard;
    card.setConfig({
      type: "custom:bitcoin-mining-card",
      view: "pool",
      pool_id: "pool-1",
      charts: true,
    });
    card.hass = hass;
    document.body.append(card);
    await card.updateComplete;
    await settle();
    await card.updateComplete;

    expect(createCardElement).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "history-graph",
        entities: [{ entity: "sensor.pool_hashrate", name: "hashrate" }],
      }),
    );
  });
});

describe("card component lifecycle", () => {
  it("renders selected miner detail and cleans up its subscription", async () => {
    const { hass, unsubscribe } = makeHass();
    const card = document.createElement("test-mining-card") as MiningManagerCard;
    card.setConfig({
      type: "custom:bitcoin-mining-card",
      view: "miner",
      miner_id: "miner-1",
      compact: true,
    });
    card.hass = hass;
    document.body.append(card);
    await card.updateComplete;
    await settle();

    expect(card.shadowRoot?.textContent).toContain("Synthetic 1");
    expect(card.shadowRoot?.textContent).toContain("accepted shares");
    expect(card.shadowRoot?.querySelector(".miner-content")?.textContent).not.toContain(
      "Synthetic 2",
    );
    card.remove();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });

  it("rejects missing selected IDs before rendering", () => {
    const card = document.createElement("test-mining-card") as MiningManagerCard;
    expect(() =>
      card.setConfig({
        type: "custom:bitcoin-mining-card",
        view: "miner",
      }),
    ).toThrow("miner_id");
  });

  it("does not fabricate chart history", async () => {
    const { hass } = makeHass();
    const card = document.createElement("test-mining-card") as MiningManagerCard;
    card.setConfig({
      type: "custom:bitcoin-mining-card",
      view: "overview",
      charts: true,
      time_window: "1h",
    });
    card.hass = hass;
    document.body.append(card);
    await card.updateComplete;
    await settle();

    expect(card.shadowRoot?.textContent).toContain("History unavailable");
    expect(card.shadowRoot?.querySelector("svg.chart")).toBeNull();
  });
});

describe("card editor", () => {
  it("loads snapshot-backed miner and pool options and emits updates", async () => {
    const { hass } = makeHass();
    const editor = new MiningCardEditor();
    editor.setConfig({
      type: "custom:bitcoin-mining-card",
      view: "miner",
      miner_id: "miner-1",
    });
    editor.hass = hass;
    document.body.append(editor);
    await editor.updateComplete;
    await settle();
    await editor.updateComplete;

    expect(editor.shadowRoot?.textContent).toContain("Example Synthetic 1");
    expect(editor.shadowRoot?.textContent).toContain("Compact layout");
    expect(editor.shadowRoot?.textContent).toContain("History time window");
    const changes = vi.fn();
    editor.addEventListener("config-changed", changes);
    const viewSelect =
      editor.shadowRoot?.querySelector<HTMLSelectElement>("select");
    if (viewSelect) {
      viewSelect.value = "pool";
      viewSelect.dispatchEvent(new Event("change"));
    }
    await editor.updateComplete;
    expect(editor.shadowRoot?.textContent).toContain("Synthetic Pool");
    const compact = Array.from(
      editor.shadowRoot?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]') ??
        [],
    )[0];
    compact?.click();
    expect(changes).toHaveBeenCalled();
  });
});

// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HomeAssistant } from "../src/ha-types";
import { MiningDashboard } from "../src/components/dashboard";
import { MiningManagerCard } from "../src/components/mining-card";
import { MiningCardEditor } from "../src/components/card-editor";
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
    expect(card.shadowRoot?.textContent).not.toContain("Synthetic 2");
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

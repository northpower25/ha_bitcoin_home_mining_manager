import { describe, expect, it } from "vitest";
import { validateCardConfig } from "../src/card-config";

describe("card config", () => {
  it("accepts only the exact Lovelace view contract", () => {
    expect(
      validateCardConfig({
        type: "custom:bitcoin-mining-card",
        view: "overview",
        compact: true,
        charts: false,
        time_window: "6h",
      }).view,
    ).toBe("overview");
    expect(() =>
      validateCardConfig({
        type: "custom:bitcoin-mining-card",
        view: "miners",
      }),
    ).toThrow("Invalid mining manager card view");
  });

  it("requires selected detail IDs", () => {
    expect(() =>
      validateCardConfig({
        type: "custom:bitcoin-mining-card",
        view: "miner",
      }),
    ).toThrow("miner_id");
    expect(
      validateCardConfig({
        type: "custom:bitcoin-mining-card",
        view: "pool",
        pool_id: "pool-1",
      }).pool_id,
    ).toBe("pool-1");
  });

  it("normalizes the previous element type", () => {
    expect(
      validateCardConfig({
        type: "custom:mining-manager-card",
        view: "overview",
      }).type,
    ).toBe("custom:bitcoin-mining-card");
  });

  it.each(["4h", "all"] as const)("accepts the required %s window", (timeWindow) => {
    expect(
      validateCardConfig({
        type: "custom:bitcoin-mining-card",
        time_window: timeWindow,
      }).time_window,
    ).toBe(timeWindow);
  });
});

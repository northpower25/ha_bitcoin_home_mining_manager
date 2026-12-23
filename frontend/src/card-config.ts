import type { LovelaceView } from "./contracts";
import type { LovelaceCardConfig } from "./ha-types";

export const lovelaceViews: LovelaceView[] = [
  "overview",
  "miner",
  "pool",
  "network",
  "energy",
];

export const validateCardConfig = (
  config: unknown,
): LovelaceCardConfig => {
  if (
    typeof config !== "object" ||
    config === null ||
    !("type" in config) ||
    ![
      "custom:bitcoin-mining-card",
      "custom:mining-manager-card",
    ].includes(config.type as string)
  ) {
    throw new Error("Invalid mining manager card config");
  }
  const candidate = config as LovelaceCardConfig;
  if (!lovelaceViews.includes(candidate.view ?? "overview")) {
    throw new Error("Invalid mining manager card view");
  }
  const view = candidate.view ?? "overview";
  if (view === "miner" && !candidate.miner_id?.trim()) {
    throw new Error("miner_id is required for the miner view");
  }
  if (view === "pool" && !candidate.pool_id?.trim()) {
    throw new Error("pool_id is required for the pool view");
  }
  if (
    candidate.time_window !== undefined &&
    !["1h", "4h", "6h", "24h", "7d", "all"].includes(candidate.time_window)
  ) {
    throw new Error("Invalid mining history time window");
  }
  if (candidate.compact !== undefined && typeof candidate.compact !== "boolean") {
    throw new Error("compact must be a boolean");
  }
  if (candidate.charts !== undefined && typeof candidate.charts !== "boolean") {
    throw new Error("charts must be a boolean");
  }
  return {
    ...candidate,
    type: "custom:bitcoin-mining-card",
    view,
    compact: candidate.compact ?? false,
  };
};

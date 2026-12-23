import type { DashboardSnapshot } from "./contracts";

export interface HistoryPoint {
  timestamp: number;
  value: number | null;
}

export type HistorySeries = Record<string, HistoryPoint[]>;

const recordTimestamp = (record: Record<string, unknown>): number | null => {
  const value = record.last_updated ?? record.lu ?? record.last_changed ?? record.lc;
  if (typeof value === "number" && Number.isFinite(value)) {
    return value * 1000;
  }
  if (typeof value === "string") {
    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? timestamp : null;
  }
  return null;
};

export const parseHistory = (
  data: Record<string, Record<string, unknown>[]>,
): HistorySeries => {
  const result: HistorySeries = {};
  for (const [entityId, records] of Object.entries(data)) {
    result[entityId] = records
      .map((record) => {
        const timestamp = recordTimestamp(record);
        const raw = record.state ?? record.s;
        const value = typeof raw === "number" ? raw : Number(raw);
        return {
          timestamp: timestamp ?? 0,
          value: Number.isFinite(value) ? value : null,
        };
      })
      .filter((point) => point.timestamp > 0)
      .slice(-500);
  }
  return result;
};

export const historyEntityIds = (
  snapshot: DashboardSnapshot,
): Record<string, string> => {
  const entities: Record<string, string> = {};
  const add = (source: unknown) => {
    if (
      typeof source === "object" &&
      source !== null &&
      "history_entities" in source
    ) {
      const values = (source as { history_entities?: unknown }).history_entities;
      if (typeof values !== "object" || values === null) return;
      for (const [metric, entityId] of Object.entries(values)) {
        if (typeof entityId === "string") entities[`${metric}:${entityId}`] = entityId;
      }
    }
  };
  snapshot.miners.forEach(add);
  snapshot.pools.forEach(add);
  (Array.isArray(snapshot.network) ? snapshot.network : [snapshot.network]).forEach(
    add,
  );
  (Array.isArray(snapshot.energy) ? snapshot.energy : [snapshot.energy]).forEach(
    add,
  );
  return entities;
};

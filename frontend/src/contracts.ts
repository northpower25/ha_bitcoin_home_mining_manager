export type Language = "de" | "en";
export type Availability = "available" | "unknown" | "unavailable" | "stale";
export type Primitive = string | number | boolean | null;

export interface Measurement {
  value?: Primitive;
  unit?: string | null;
  quality?: Availability | "valid";
  updated_at?: string | null;
}

export interface Miner {
  miner_id: string;
  name?: string | null;
  status?: string | null;
  hashrate?: Measurement | number | null;
  power?: Measurement | number | null;
  temperature?: Measurement | number | null;
  manufacturer?: string;
  model?: string;
  connection_state?: string | null;
  available?: boolean;
  history_entities?: Record<string, string>;
  measurements?: Record<string, Measurement | null>;
  counters?: Record<string, number | null>;
  [key: string]: unknown;
}

export interface Pool {
  pool_id: string;
  name?: string | null;
  status?: string | null;
  available?: boolean;
  history_entities?: Record<string, string>;
  [key: string]: unknown;
}

export interface Fleet {
  status?: string | null;
  miner_count?: number | null;
  online_count?: number | null;
  total?: number | null;
  online?: number | null;
  offline?: number | null;
  unknown?: number | null;
  hashrate?: Measurement | number | null;
  power?: Measurement | number | null;
  efficiency?: Measurement | number | null;
  hashrate_hs?: number | null;
  power_w?: number | null;
  efficiency_j_per_th?: number | null;
  quality?: string | null;
  [key: string]: unknown;
}

export interface DashboardSnapshot {
  schema_version: number;
  generated_at: string | null;
  capabilities: Record<string, boolean | string | null>;
  fleet: Fleet;
  miners: Miner[];
  pools: Pool[];
  network: Record<string, unknown> | Record<string, unknown>[];
  energy: Record<string, unknown> | Record<string, unknown>[];
  alerts?: DashboardAlert[];
}

export interface DashboardAlert {
  code: string;
  section: string;
  severity: string;
  message: string;
}

export type LovelaceView = "overview" | "miner" | "pool" | "network" | "energy";
export type DashboardSection =
  | LovelaceView
  | "events"
  | "control"
  | "diagnostics";

export type TimeWindow = "1h" | "4h" | "24h" | "7d" | "all";

export interface DashboardSubscriptionEvent {
  event: DashboardSnapshot;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isDashboardSnapshot = (value: unknown): value is DashboardSnapshot => {
  if (!isRecord(value)) return false;
  return (
    value.schema_version === 1 &&
    (typeof value.generated_at === "string" || value.generated_at === null) &&
    isRecord(value.capabilities) &&
    isRecord(value.fleet) &&
    Array.isArray(value.miners) &&
    Array.isArray(value.pools) &&
    (value.alerts === undefined ||
      (Array.isArray(value.alerts) &&
        value.alerts.every(
          (alert) =>
            isRecord(alert) &&
            typeof alert.code === "string" &&
            typeof alert.section === "string" &&
            typeof alert.severity === "string" &&
            typeof alert.message === "string",
        ))) &&
    (isRecord(value.network) ||
      (Array.isArray(value.network) &&
        value.network.every((item) => isRecord(item)))) &&
    (isRecord(value.energy) ||
      (Array.isArray(value.energy) && value.energy.every((item) => isRecord(item))))
  );
};

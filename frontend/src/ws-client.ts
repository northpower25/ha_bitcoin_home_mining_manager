import type { DashboardSnapshot, Miner, Pool, TimeWindow } from "./contracts";
import { isDashboardSnapshot } from "./contracts";
import type { HomeAssistantConnection } from "./ha-types";
import { parseHistory, type HistorySeries } from "./history";

const COMMAND = "bitcoin_home_mining_manager/dashboard";

export class MiningWebSocketClient {
  public constructor(private readonly connection: HomeAssistantConnection) {}

  public async getSnapshot(): Promise<DashboardSnapshot> {
    const result = await this.connection.sendMessagePromise<unknown>({
      type: `${COMMAND}/get`,
    });
    if (!isDashboardSnapshot(result)) {
      throw new Error("Invalid mining dashboard response");
    }
    return result;
  }

  public getMiners(): Promise<Miner[]> {
    return this.connection
      .sendMessagePromise<{ miners: Miner[] }>({ type: `${COMMAND}/miners` })
      .then((result) => result.miners);
  }

  public getMiner(minerId: string): Promise<Miner | null> {
    return this.connection
      .sendMessagePromise<{ miner: Miner | null }>({
        type: `${COMMAND}/miner`,
        miner_id: minerId,
      })
      .then((result) => result.miner);
  }

  public getPools(): Promise<Pool[]> {
    return this.connection
      .sendMessagePromise<{ pools: Pool[] }>({ type: `${COMMAND}/pools` })
      .then((result) => result.pools);
  }

  public getNetwork(): Promise<Record<string, unknown>[]> {
    return this.connection
      .sendMessagePromise<{ network: Record<string, unknown>[] }>({
        type: `${COMMAND}/network`,
      })
      .then((result) => result.network);
  }

  public getEnergy(): Promise<Record<string, unknown>[]> {
    return this.connection
      .sendMessagePromise<{ energy: Record<string, unknown>[] }>({
        type: `${COMMAND}/energy`,
      })
      .then((result) => result.energy);
  }

  public async subscribe(
    listener: (snapshot: DashboardSnapshot) => void,
  ): Promise<() => void> {
    const unsubscribe = await this.connection.subscribeMessage<unknown>(
      (message) => {
        const candidate =
          typeof message === "object" &&
          message !== null &&
          "event" in message
            ? message.event
            : message;
        if (isDashboardSnapshot(candidate)) listener(candidate);
      },
      { type: `${COMMAND}/subscribe` },
    );
    return unsubscribe;
  }

  public async getHistory(
    entityIds: string[],
    timeWindow: TimeWindow | "6h" = "24h",
  ): Promise<HistorySeries> {
    if (entityIds.length === 0) return {};
    const hours = {
      "1h": 1,
      "4h": 4,
      "6h": 6,
      "24h": 24,
      "7d": 168,
      all: null,
    }[timeWindow];
    const start = new Date(
      hours === null ? 0 : Date.now() - hours * 60 * 60 * 1000,
    ).toISOString();
    const bounded = [...new Set(entityIds)].slice(0, 48);
    const batches: HistorySeries = {};
    for (let index = 0; index < bounded.length; index += 12) {
      const result = await this.connection.sendMessagePromise<
        Record<string, Record<string, unknown>[]>
      >({
        type: "history/history_during_period",
        start_time: start,
        entity_ids: bounded.slice(index, index + 12),
        minimal_response: false,
        no_attributes: true,
        significant_changes_only: true,
      });
      Object.assign(batches, parseHistory(result));
    }
    return batches;
  }
}

import { describe, expect, it, vi } from "vitest";
import type { DashboardSnapshot } from "../src/contracts";
import type { HomeAssistantConnection } from "../src/ha-types";
import { MiningWebSocketClient } from "../src/ws-client";

const snapshot: DashboardSnapshot = {
  schema_version: 1,
  generated_at: null,
  capabilities: { read_only: true },
  fleet: {},
  miners: [],
  pools: [],
  network: {},
  energy: {},
};

describe("MiningWebSocketClient", () => {
  it("uses only integration websocket commands", async () => {
    const sendMessagePromise = vi.fn().mockResolvedValue(snapshot);
    const connection = {
      sendMessagePromise,
      subscribeMessage: vi.fn(),
    } as unknown as HomeAssistantConnection;
    const client = new MiningWebSocketClient(connection);

    await expect(client.getSnapshot()).resolves.toEqual(snapshot);
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "bitcoin_home_mining_manager/dashboard/get",
    });
  });

  it("rejects malformed snapshots", async () => {
    const connection = {
      sendMessagePromise: vi.fn().mockResolvedValue({ fleet: null }),
      subscribeMessage: vi.fn(),
    } as unknown as HomeAssistantConnection;
    await expect(new MiningWebSocketClient(connection).getSnapshot()).rejects.toThrow(
      "Invalid mining dashboard response",
    );
  });

  it("unwraps subscription events and supplies unsubscribe cleanup", async () => {
    let callback: ((message: unknown) => void) | undefined;
    const cleanup = vi.fn();
    const connection = {
      sendMessagePromise: vi.fn(),
      subscribeMessage: vi.fn((listener: (message: unknown) => void) => {
        callback = listener;
        return Promise.resolve(cleanup);
      }),
    } as unknown as HomeAssistantConnection;
    const listener = vi.fn();
    const unsubscribe = await new MiningWebSocketClient(connection).subscribe(listener);
    callback?.({ event: snapshot });

    expect(listener).toHaveBeenCalledWith(snapshot);
    expect(unsubscribe).toBe(cleanup);
  });

  it("loads bounded recorder batches and parses ISO timestamps", async () => {
    const sendMessagePromise = vi
      .fn()
      .mockResolvedValueOnce({
        "sensor.miner_0": [
          {
            state: "12.5",
            last_updated: "2026-12-22T12:00:00+00:00",
          },
        ],
      })
      .mockResolvedValue({});
    const connection = {
      sendMessagePromise,
      subscribeMessage: vi.fn(),
    } as unknown as HomeAssistantConnection;
    const entityIds = Array.from(
      { length: 25 },
      (_, index) => `sensor.miner_${index}`,
    );

    const history = await new MiningWebSocketClient(connection).getHistory(
      entityIds,
      "1h",
    );

    expect(sendMessagePromise).toHaveBeenCalledTimes(3);
    expect(history["sensor.miner_0"]?.[0]).toEqual({
      timestamp: Date.parse("2026-12-22T12:00:00+00:00"),
      value: 12.5,
    });
  });
});

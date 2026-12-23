import { describe, expect, it, vi } from "vitest";
import type { DashboardSnapshot } from "../src/contracts";
import type { HomeAssistantConnection } from "../src/ha-types";
import { MiningWebSocketClient } from "../src/ws-client";
import { downsample } from "../src/history";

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

  it("uses epoch start for the full available history window", async () => {
    const sendMessagePromise = vi.fn().mockResolvedValue({});
    const client = new MiningWebSocketClient({
      sendMessagePromise,
      subscribeMessage: vi.fn(),
    });

    await client.getHistory(["sensor.hashrate"], "all");

    expect(sendMessagePromise).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "history/history_during_period",
        start_time: "1970-01-01T00:00:00.000Z",
      }),
    );
  });

  it("downsampling preserves gaps, extrema and chronological order", () => {
    const points = Array.from({ length: 800 }, (_, index) => ({
      timestamp: index,
      value: index === 321 ? null : index === 456 ? 10000 : index,
    }));

    const result = downsample(points);

    expect(result.length).toBeLessThanOrEqual(500);
    expect(result.some((point) => point.timestamp === 321 && point.value === null)).toBe(
      true,
    );
    expect(result.some((point) => point.timestamp === 456 && point.value === 10000)).toBe(
      true,
    );
    expect(result).toEqual(
      [...result].sort((left, right) => left.timestamp - right.timestamp),
    );
  });
});

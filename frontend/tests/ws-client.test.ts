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
});

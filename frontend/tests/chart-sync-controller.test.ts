import { describe, expect, it } from "vitest";
import { ChartSyncController } from "../src/services/chart-sync-controller";

describe("ChartSyncController", () => {
  it("zooms, pans, resets and shares one cursor across the extent", () => {
    const controller = new ChartSyncController();
    controller.setExtent(0, 100);
    controller.cursor = 50;

    controller.zoom(0.25, 0.75);
    expect(controller.getViewport()).toEqual([25, 75]);
    controller.pan(0.25, 0.5);
    expect(controller.getViewport()).toEqual([12.5, 62.5]);
    expect(controller.cursor).toBe(50);

    controller.reset();
    expect(controller.getViewport()).toEqual([0, 100]);
    expect(controller.cursor).toBeNull();
  });

  it("bounds panning and ignores sub-threshold zoom", () => {
    const controller = new ChartSyncController();
    controller.setExtent(0, 100);
    controller.zoom(0.1, 0.101);
    expect(controller.getViewport()).toEqual([0, 100]);
    controller.pan(0, 1);
    expect(controller.getViewport()).toEqual([0, 100]);
  });

  it("preserves a manual viewport when live data extends the extent", () => {
    const controller = new ChartSyncController();
    controller.setExtent(0, 100);
    controller.zoom(0.25, 0.75);
    controller.cursor = 50;

    controller.setExtent(0, 120);

    expect(controller.getViewport()).toEqual([25, 75]);
    expect(controller.cursor).toBe(50);
  });
});

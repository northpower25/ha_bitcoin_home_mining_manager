export type ChartViewport = readonly [number, number];

export class ChartSyncController {
  private extent: ChartViewport | null = null;
  private viewport: ChartViewport | null = null;
  public cursor: number | null = null;

  public setExtent(start: number, end: number): void {
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      this.extent = null;
      this.viewport = null;
      this.cursor = null;
      return;
    }
    if (this.extent === null || this.viewport === null) {
      this.extent = [start, end];
      this.viewport = [start, end];
      this.cursor = null;
      return;
    }
    this.extent = [start, end];
    const width = Math.min(this.viewport[1] - this.viewport[0], end - start);
    const viewportEnd = Math.min(
      end,
      Math.max(start + width, this.viewport[1]),
    );
    const viewportStart = Math.max(start, Math.min(viewportEnd - width, this.viewport[0]));
    this.viewport = [viewportStart, viewportEnd];
    if (this.cursor !== null) {
      this.cursor = Math.max(start, Math.min(end, this.cursor));
    }
  }

  public getViewport(): ChartViewport | null {
    return this.viewport;
  }

  public zoom(from: number, to: number): void {
    const current = this.viewport;
    if (!current || !this.extent) return;
    const start = Math.min(from, to);
    const end = Math.max(from, to);
    const width = end - start;
    if (width < 0.005) return;
    this.viewport = [
      current[0] + start * (current[1] - current[0]),
      current[0] + end * (current[1] - current[0]),
    ];
  }

  public pan(from: number, to: number): void {
    const current = this.viewport;
    const extent = this.extent;
    if (!current || !extent) return;
    const width = current[1] - current[0];
    let start = current[0] + (from - to) * width;
    start = Math.max(extent[0], Math.min(extent[1] - width, start));
    this.viewport = [start, start + width];
  }

  public reset(): void {
    this.viewport = this.extent;
    this.cursor = null;
  }
}

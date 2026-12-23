import type { DashboardSnapshot } from "./contracts";

export type StoreListener = (state: DashboardState) => void;

export interface DashboardState {
  snapshot: DashboardSnapshot | null;
  loading: boolean;
  error: string | null;
}

export class DashboardStore {
  private state: DashboardState = {
    snapshot: null,
    loading: true,
    error: null,
  };
  private readonly listeners = new Set<StoreListener>();

  public get(): DashboardState {
    return this.state;
  }

  public subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  public replace(snapshot: DashboardSnapshot): void {
    this.set({ snapshot, loading: false, error: null });
  }

  public begin(): void {
    this.set({ ...this.state, loading: true, error: null });
  }

  public fail(error: unknown): void {
    this.set({
      ...this.state,
      loading: false,
      error: error instanceof Error ? error.message : "Mining dashboard unavailable",
    });
  }

  private set(state: DashboardState): void {
    this.state = state;
    for (const listener of this.listeners) listener(state);
  }
}

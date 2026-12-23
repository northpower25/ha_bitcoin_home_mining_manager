export interface HomeAssistantConnection {
  sendMessagePromise<T>(message: Record<string, unknown>): Promise<T>;
  subscribeMessage<T>(
    callback: (message: T) => void,
    message: Record<string, unknown>,
  ): Promise<() => void>;
}

export interface HomeAssistant {
  language?: string;
  connection: HomeAssistantConnection;
  formatEntityState?: (state: HomeAssistant["states"][string]) => string;
  states: Record<
    string,
    {
      state: string;
      attributes: Record<string, unknown>;
      last_changed?: string;
    }
  >;
}

export interface LovelaceCardConfig {
  type: string;
  title?: string;
  view?: "overview" | "miner" | "pool" | "network" | "energy";
  miner_id?: string;
  pool_id?: string;
  compact?: boolean;
  charts?: boolean;
  time_window?: "1h" | "4h" | "6h" | "24h" | "7d" | "all";
  [key: string]: unknown;
}

export interface LovelaceCardHelpers {
  createCardElement(config: LovelaceCardConfig): HTMLElement;
}

declare global {
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description: string;
      preview?: boolean;
    }>;
    loadCardHelpers?: () => Promise<LovelaceCardHelpers>;
  }
}

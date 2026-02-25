export interface PriceData {
  usd: number;
  usd_24h_change?: number;
}

export type PriceMap = Record<string, PriceData>;

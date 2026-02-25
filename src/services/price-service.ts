import { PriceMap } from '../types/price';
import { config } from '../config';

export async function fetchPrices(tokenIds: string[]): Promise<PriceMap> {
  if (tokenIds.length === 0) return {};

  const ids = tokenIds.join(',');
  const url = `${config.coingecko.apiUrl}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (config.coingecko.apiKey) {
    headers['x-cg-demo-key'] = config.coingecko.apiKey;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(
      `CoinGecko API error: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as Record<
    string,
    { usd: number; usd_24h_change?: number }
  >;

  const prices: PriceMap = {};
  for (const id of tokenIds) {
    if (data[id]) {
      prices[id] = {
        usd: data[id].usd,
        usd_24h_change: data[id].usd_24h_change,
      };
    }
  }
  return prices;
}

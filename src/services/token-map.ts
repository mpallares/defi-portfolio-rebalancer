// Maps CoinGecko token IDs to Ethereum mainnet contract addresses.
// Native ETH uses the 1inch sentinel address.
export const TOKEN_ADDRESS_MAP: Record<string, `0x${string}`> = {
  ethereum: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
  bitcoin: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',       // WBTC
  'usd-coin': '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',   // USDC
  tether: '0xdAC17F958D2ee523a2206206994597C13D831ec7',         // USDT
  dai: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
  chainlink: '0x514910771AF9Ca656af840dff83E8264EcF986CA',      // LINK
  uniswap: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',       // UNI
  aave: '0x7Fc66500c84A76Ad7e9c93437bFc5Ac33E2DDaE9',
  solana: '0xD31a59c85aE9D8edEFec411186437e5a4383826d',         // SOL (Wormhole)
};

export const TOKEN_DECIMALS: Record<string, number> = {
  ethereum: 18,
  bitcoin: 8,
  'usd-coin': 6,
  tether: 6,
  dai: 18,
  chainlink: 18,
  uniswap: 18,
  aave: 18,
  solana: 9,
};

export function getTokenAddress(coingeckoId: string): `0x${string}` {
  const address = TOKEN_ADDRESS_MAP[coingeckoId];
  if (!address) {
    throw new Error(`No Ethereum address mapping for token: ${coingeckoId}`);
  }
  return address;
}

export function getTokenDecimals(coingeckoId: string): number {
  const decimals = TOKEN_DECIMALS[coingeckoId];
  if (decimals === undefined) {
    throw new Error(`No decimals mapping for token: ${coingeckoId}`);
  }
  return decimals;
}

export function isNativeEth(coingeckoId: string): boolean {
  return coingeckoId === 'ethereum';
}

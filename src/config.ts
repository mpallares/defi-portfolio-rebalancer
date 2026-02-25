import dotenv from 'dotenv';
dotenv.config();

export const config = {
  temporal: {
    address: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
    namespace: process.env.TEMPORAL_NAMESPACE || 'default',
    taskQueue: process.env.TEMPORAL_TASK_QUEUE || 'rebalance-task-queue',
  },
  coingecko: {
    apiUrl: process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3',
    apiKey: process.env.COINGECKO_API_KEY || '',
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
  },
  simulation: {
    swapFailureRate: parseFloat(process.env.SWAP_FAILURE_RATE || '0.15'),
    compensationFailureRate: parseFloat(process.env.COMPENSATION_FAILURE_RATE || '0.05'),
    delayMs: parseInt(process.env.SIMULATE_DELAY_MS || '500', 10),
  },
  oneInch: {
    apiKey: process.env.ONE_INCH_API_KEY || '',
    apiUrl: process.env.ONE_INCH_API_URL || 'https://api.1inch.dev',
    chainId: parseInt(process.env.CHAIN_ID || '1', 10),
  },
  wallet: {
    rpcUrl: process.env.RPC_URL || '',
    privateKey: process.env.WALLET_PRIVATE_KEY || '',
  },
};

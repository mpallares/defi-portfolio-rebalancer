export interface Trade {
  id: string;
  fromToken: string;
  toToken: string;
  fromAmount: number;
  toAmount: number;
  estimatedValueUsd: number;
}

export interface TradePlan {
  trades: Trade[];
  totalValueMoved: number;
}

export interface SwapResult {
  tradeId: string;
  success: boolean;
  fromToken: string;
  toToken: string;
  fromAmount: number;
  toAmount: number;
  actualSlippage: number;
  txHash: string;
  timestamp: number;
  error?: string;
}

export interface CompensationRecord {
  originalTradeId: string;
  success: boolean;
  txHash?: string;
  error?: string;
  timestamp: number;
}

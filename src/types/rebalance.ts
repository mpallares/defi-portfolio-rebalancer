import { SwapResult, CompensationRecord, TradePlan } from './trade';

export enum RebalancePhase {
  FETCHING_HOLDINGS = 'FETCHING_HOLDINGS',
  FETCHING_PRICES = 'FETCHING_PRICES',
  CALCULATING_DRIFT = 'CALCULATING_DRIFT',
  GENERATING_TRADE_PLAN = 'GENERATING_TRADE_PLAN',
  EXECUTING_SWAPS = 'EXECUTING_SWAPS',
  COMPENSATING = 'COMPENSATING',
  NOTIFYING = 'NOTIFYING',
  COMPLETED = 'COMPLETED',
}

export interface DriftResult {
  token: string;
  currentPercentage: number;
  targetPercentage: number;
  driftPercentage: number;
  valueUsd: number;
}

export interface RebalanceInput {
  portfolioId: string;
  driftThresholdOverride?: number;
}

export interface RebalanceStatus {
  phase: RebalancePhase;
  progress: string;
  swapsCompleted: number;
  swapsTotal: number;
}

export interface RebalanceResult {
  workflowId: string;
  portfolioId: string;
  success: boolean;
  rebalanceNeeded: boolean;
  driftResults: DriftResult[];
  tradePlan?: TradePlan;
  swapResults: SwapResult[];
  compensations: CompensationRecord[];
  error?: string;
  startedAt: number;
  completedAt: number;
}

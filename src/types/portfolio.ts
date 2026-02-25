export interface Holding {
  token: string;
  chain: string;
  amount: number;
  valueUsd: number;
}

export interface TargetAllocation {
  token: string;
  percentage: number; // 0.0 to 1.0
}

export interface Portfolio {
  id: string;
  name: string;
  holdings: Holding[];
  targetAllocations: TargetAllocation[];
  driftThreshold: number; // e.g. 0.05 = 5%
}

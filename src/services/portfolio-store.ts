import { prisma } from './prisma';
import { Portfolio, Holding, TargetAllocation } from '../types/portfolio';

function toPortfolio(row: {
  id: string;
  name: string;
  driftThreshold: number;
  holdings: { token: string; chain: string; amount: number; valueUsd: number }[];
  targetAllocations: { token: string; percentage: number }[];
}): Portfolio {
  return {
    id: row.id,
    name: row.name,
    driftThreshold: row.driftThreshold,
    holdings: row.holdings.map((h) => ({
      token: h.token,
      chain: h.chain,
      amount: h.amount,
      valueUsd: h.valueUsd,
    })),
    targetAllocations: row.targetAllocations.map((t) => ({
      token: t.token,
      percentage: t.percentage,
    })),
  };
}

export async function listPortfolios(): Promise<Portfolio[]> {
  const rows = await prisma.portfolio.findMany({
    include: { holdings: true, targetAllocations: true },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map(toPortfolio);
}

export async function getPortfolio(id: string): Promise<Portfolio | null> {
  const row = await prisma.portfolio.findUnique({
    where: { id },
    include: { holdings: true, targetAllocations: true },
  });
  if (!row) return null;
  return toPortfolio(row);
}

export async function createPortfolio(
  name: string,
  driftThreshold: number,
  holdings: Omit<Holding, 'valueUsd'>[],
  targetAllocations: TargetAllocation[]
): Promise<Portfolio> {
  const row = await prisma.portfolio.create({
    data: {
      name,
      driftThreshold,
      holdings: {
        create: holdings.map((h) => ({
          token: h.token,
          chain: h.chain,
          amount: h.amount,
          valueUsd: 0,
        })),
      },
      targetAllocations: {
        create: targetAllocations.map((t) => ({
          token: t.token,
          percentage: t.percentage,
        })),
      },
    },
    include: { holdings: true, targetAllocations: true },
  });
  return toPortfolio(row);
}

export async function updateHoldingValues(
  portfolioId: string,
  updates: { token: string; valueUsd: number }[]
): Promise<void> {
  await prisma.$transaction(
    updates.map((u) =>
      prisma.holding.updateMany({
        where: { portfolioId, token: u.token },
        data: { valueUsd: u.valueUsd },
      })
    )
  );
}

export async function updateHoldingAmounts(
  portfolioId: string,
  updates: { token: string; amount: number }[]
): Promise<void> {
  await prisma.$transaction(
    updates.map((u) =>
      prisma.holding.updateMany({
        where: { portfolioId, token: u.token },
        data: { amount: u.amount },
      })
    )
  );
}

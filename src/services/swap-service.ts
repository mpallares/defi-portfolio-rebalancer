import {
  createWalletClient,
  createPublicClient,
  http,
  type Hex,
} from 'viem';
import { mainnet } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';
import { config } from '../config';
import { SwapResult, CompensationRecord } from '../types/trade';
import { getTokenAddress, getTokenDecimals, isNativeEth } from './token-map';

function getClients() {
  const account = privateKeyToAccount(config.wallet.privateKey as Hex);
  const transport = http(config.wallet.rpcUrl);

  const walletClient = createWalletClient({
    account,
    chain: mainnet,
    transport,
  });

  const publicClient = createPublicClient({
    chain: mainnet,
    transport,
  });

  return { walletClient, publicClient, account };
}

function oneInchHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${config.oneInch.apiKey}`,
    Accept: 'application/json',
  };
}

function oneInchBaseUrl(): string {
  return `${config.oneInch.apiUrl}/swap/v6.0/${config.oneInch.chainId}`;
}

async function checkAllowance(
  tokenAddress: string,
  walletAddress: string
): Promise<string> {
  const params = new URLSearchParams({ tokenAddress, walletAddress });
  const url = `${oneInchBaseUrl()}/approve/allowance?${params}`;
  const response = await fetch(url, { headers: oneInchHeaders() });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`1inch allowance check error (${response.status}): ${body}`);
  }

  const data = await response.json();
  return data.allowance;
}

async function approveToken(tokenAddress: string, amount: string): Promise<string> {
  const params = new URLSearchParams({ tokenAddress, amount });
  const url = `${oneInchBaseUrl()}/approve/transaction?${params}`;
  const response = await fetch(url, { headers: oneInchHeaders() });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`1inch approve tx error (${response.status}): ${body}`);
  }

  const txData = await response.json();
  const { walletClient, publicClient } = getClients();

  const hash = await walletClient.sendTransaction({
    to: txData.to as Hex,
    data: txData.data as Hex,
    value: txData.value ? BigInt(txData.value) : 0n,
  });

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status === 'reverted') {
    throw new Error(`Token approval transaction reverted: ${hash}`);
  }

  return hash;
}

export async function executeSwap(
  tradeId: string,
  fromTokenId: string,
  toTokenId: string,
  amountRaw: string,
  slippage: number = 1
): Promise<SwapResult> {
  const { walletClient, publicClient, account } = getClients();
  const fromAddress = getTokenAddress(fromTokenId);
  const toAddress = getTokenAddress(toTokenId);
  const fromDecimals = getTokenDecimals(fromTokenId);
  const toDecimals = getTokenDecimals(toTokenId);

  // Check and approve token allowance if not native ETH
  if (!isNativeEth(fromTokenId)) {
    const allowance = await checkAllowance(fromAddress, account.address);
    if (BigInt(allowance) < BigInt(amountRaw)) {
      await approveToken(fromAddress, amountRaw);
    }
  }

  // Build and execute the swap via 1inch
  const params = new URLSearchParams({
    src: fromAddress,
    dst: toAddress,
    amount: amountRaw,
    from: account.address,
    slippage: slippage.toString(),
    disableEstimate: 'false',
    allowPartialFill: 'false',
  });

  const url = `${oneInchBaseUrl()}/swap?${params}`;
  const response = await fetch(url, { headers: oneInchHeaders() });

  if (!response.ok) {
    const body = await response.text();
    return {
      tradeId,
      success: false,
      fromToken: fromTokenId,
      toToken: toTokenId,
      fromAmount: Number(amountRaw) / 10 ** fromDecimals,
      toAmount: 0,
      actualSlippage: 0,
      txHash: '',
      timestamp: Date.now(),
      error: `1inch swap API error (${response.status}): ${body}`,
    };
  }

  const swapData = await response.json();

  // Sign and broadcast the swap transaction
  try {
    const hash = await walletClient.sendTransaction({
      to: swapData.tx.to as Hex,
      data: swapData.tx.data as Hex,
      value: swapData.tx.value ? BigInt(swapData.tx.value) : 0n,
      gas: swapData.tx.gas ? BigInt(swapData.tx.gas) : undefined,
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status === 'reverted') {
      throw new Error('Transaction reverted');
    }

    const toAmountRaw = swapData.dstAmount ?? swapData.toAmount;
    const toAmountHuman = Number(toAmountRaw) / 10 ** toDecimals;
    const fromAmountHuman = Number(amountRaw) / 10 ** fromDecimals;

    return {
      tradeId,
      success: true,
      fromToken: fromTokenId,
      toToken: toTokenId,
      fromAmount: fromAmountHuman,
      toAmount: toAmountHuman,
      actualSlippage: 0,
      txHash: hash,
      timestamp: Date.now(),
    };
  } catch (err) {
    return {
      tradeId,
      success: false,
      fromToken: fromTokenId,
      toToken: toTokenId,
      fromAmount: Number(amountRaw) / 10 ** fromDecimals,
      toAmount: 0,
      actualSlippage: 0,
      txHash: '',
      timestamp: Date.now(),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function compensateSwap(
  swapResult: SwapResult
): Promise<CompensationRecord> {
  const toDecimals = getTokenDecimals(swapResult.toToken);
  const reverseAmountRaw = Math.floor(
    swapResult.toAmount * 10 ** toDecimals
  ).toString();

  try {
    const reverseResult = await executeSwap(
      `compensation-${swapResult.tradeId}`,
      swapResult.toToken,
      swapResult.fromToken,
      reverseAmountRaw,
      3
    );

    return {
      originalTradeId: swapResult.tradeId,
      success: reverseResult.success,
      txHash: reverseResult.txHash || undefined,
      error: reverseResult.error,
      timestamp: Date.now(),
    };
  } catch (err) {
    return {
      originalTradeId: swapResult.tradeId,
      success: false,
      error: err instanceof Error ? err.message : String(err),
      timestamp: Date.now(),
    };
  }
}

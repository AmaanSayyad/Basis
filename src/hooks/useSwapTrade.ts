"use client";

import { useCallback, useState } from "react";
import {
  useAccount,
  usePublicClient,
  useSendTransaction,
  useSignTypedData,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { base } from "viem/chains";
import { erc20Abi, maxUint256, type Address } from "viem";
import type { BasisPair, SwapQuote, SwapSide, SwapStep } from "@/lib/types";
import {
  isEthLikeSymbol,
  isNativeEthAddress,
  KYBER_NATIVE_ETH,
} from "@/lib/constants";
import { usdToAmountInRaw } from "@/lib/swap-amount";
import { recordTrade } from "@/lib/trade-history";
import { trackEvent } from "@/lib/track";
import type { DexSwapQuote } from "@/lib/kyber-swap";

export type TradeStatus =
  | "idle"
  | "quoting"
  | "approving"
  | "signing"
  | "preparing"
  | "swapping"
  | "confirming"
  | "success"
  | "error";

type TradeResult = {
  hash?: `0x${string}`;
  expectedOutRaw?: string;
  minimumOutRaw?: string;
};

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const json = (await res.json()) as T & {
      error?: string;
      code?: string;
      action?: string;
    };
    if (!res.ok) {
      const err = new Error(
        json.error || `Request failed (${res.status})`,
      ) as Error & { code?: string };
      err.code = json.code;
      throw err;
    }
    return json;
  } catch (e) {
    if ((e as Error)?.name === "AbortError") {
      throw new Error("Quote timed out. Wait a few seconds and try again.");
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function isExternalPair(pair: BasisPair) {
  return pair.source === "dexscreener" || pair.market === "external";
}

function isQuoteProtectionError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes("quote protection") ||
    lower.includes("paired-asset settlement") ||
    lower.includes("paired asset settlement")
  );
}

function friendlyTradeError(e: unknown, stockSymbol?: string): string {
  const raw =
    e instanceof Error
      ? e.message
      : typeof e === "string"
        ? e
        : "Trade failed";
  const lower = raw.toLowerCase();

  if (
    lower.includes("user rejected") ||
    lower.includes("user denied") ||
    lower.includes("rejected the request") ||
    lower.includes("denied transaction signature") ||
    lower.includes("request rejected") ||
    (e as { code?: number | string })?.code === 4001 ||
    (e as { cause?: { code?: number } })?.cause?.code === 4001
  ) {
    return "You cancelled in MetaMask. Tap Buy again when ready.";
  }

  if (isQuoteProtectionError(raw)) {
    const stock = stockSymbol || "the paired stock";
    return `ETH route unavailable for this size. Switch Pay with to ${stock} and try again.`;
  }

  if (lower.includes("insufficient funds")) {
    return "Insufficient funds for gas or trade amount.";
  }

  if (
    lower.includes("rate limit") ||
    lower.includes("quota exceeded") ||
    lower.includes("keyless") ||
    (e as { code?: string })?.code === "quota_exceeded" ||
    (e as { code?: string })?.code === "rate_limit_exceeded"
  ) {
    return "Swap rate limit hit. Wait ~30s and retry.";
  }

  const firstLine = raw.split(/\n|Details:/i)[0]?.trim() ?? raw;
  if (firstLine.length > 160) return `${firstLine.slice(0, 157)}…`;
  return firstLine || "Trade failed";
}

function recordSuccess(opts: {
  address: string;
  pair: BasisPair;
  side: SwapSide;
  usdAmount: number;
  expectedOut?: string;
  hash: `0x${string}`;
}) {
  const { address, pair, side, usdAmount, expectedOut, hash } = opts;
  const outDecimals = side === "buy" ? pair.decimals : pair.stockDecimals;
  let tokenAmount = usdAmount / (pair.priceUsd || 1);
  try {
    if (expectedOut && side === "buy") {
      const raw = BigInt(expectedOut);
      const base = 10n ** BigInt(Math.max(0, Math.min(outDecimals, 18)));
      tokenAmount = Number(raw / base) + Number(raw % base) / Number(base);
    }
  } catch {
    /* keep estimate */
  }

  try {
    recordTrade({
      wallet: address,
      side,
      tokenAddress: pair.address,
      symbol: pair.symbol,
      name: pair.name,
      imageUrl: pair.imageUrl,
      stockSymbol: pair.stockSymbol,
      usdNotional: usdAmount,
      tokenAmount,
      priceUsd: pair.priceUsd,
      txHash: hash,
    });
    trackEvent("trade_success", {
      side,
      symbol: pair.symbol,
      source: pair.source ?? "o1",
      usd: Math.round(usdAmount * 100) / 100,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("basis-trades"));
    }
  } catch {
    /* journal is best-effort */
  }
}

export function useSwapTrade(pair: BasisPair) {
  const { address, isConnected, chainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { signTypedDataAsync } = useSignTypedData();
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient({ chainId: base.id });

  const [status, setStatus] = useState<TradeStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [quote, setQuote] = useState<SwapQuote | null>(null);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();
  const [result, setResult] = useState<TradeResult | null>(null);

  const receipt = useWaitForTransactionReceipt({
    hash: txHash,
    query: { enabled: !!txHash },
  });

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setQuote(null);
    setTxHash(undefined);
    setResult(null);
  }, []);

  const runSteps = useCallback(
    async (steps: SwapStep[]) => {
      let permit2Signature: `0x${string}` | undefined;

      for (const step of steps) {
        if (step.kind === "transaction") {
          setStatus("approving");
          const tx = step.transaction;
          await sendTransactionAsync({
            to: tx.to as `0x${string}`,
            data: tx.data,
            value: BigInt(tx.value || "0"),
            chainId: base.id,
          });
          await wait(2500);
        } else if (step.kind === "typed_data") {
          setStatus("signing");
          const td = step.typed_data;
          permit2Signature = await signTypedDataAsync({
            domain: td.domain as Parameters<
              typeof signTypedDataAsync
            >[0]["domain"],
            types: td.types,
            primaryType: td.primaryType,
            message: td.message as Record<string, unknown>,
          });
        }
      }

      return permit2Signature;
    },
    [sendTransactionAsync, signTypedDataAsync],
  );

  const executeDex = useCallback(
    async (
      side: SwapSide,
      usdAmount: number,
      slippagePct: number,
      opts?: { amountInRaw?: string; settlementToken?: string },
    ) => {
      if (!isConnected || !address) {
        throw new Error("Connect a wallet on Base to trade");
      }
      if (Number(chainId) !== base.id) {
        await switchChainAsync({ chainId: base.id });
      }

      const amountInRaw =
        opts?.amountInRaw ||
        usdToAmountInRaw(pair, side, usdAmount).amountInRaw;
      const slippageBps = Math.round(slippagePct * 100);

      const payNativeEth =
        side === "buy" &&
        (Boolean(opts?.settlementToken && isNativeEthAddress(opts.settlementToken)) ||
          isEthLikeSymbol(pair.stockSymbol));

      const tokenIn = (
        side === "buy"
          ? payNativeEth
            ? KYBER_NATIVE_ETH
            : pair.stockAddress
          : pair.address
      ) as Address;
      const tokenOut = (
        side === "buy" ? pair.address : pair.stockAddress
      ) as Address;

      setStatus("quoting");
      const { quote: dex } = await postJson<{ quote: DexSwapQuote }>(
        "/api/swaps/dex/quote",
        {
          tokenIn,
          tokenOut,
          amountIn: amountInRaw,
          wallet: address,
          slippageBps,
        },
      );

      // Minimal quote shape for UI estimated-out display
      setQuote({
        quote_id: `dex:${dex.router}`,
        prepared_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 60_000).toISOString(),
        chain_id: base.id,
        input_currency: tokenIn,
        output_currency: tokenOut,
        amount_in_raw: dex.amountIn,
        expected_out_raw: dex.amountOut,
        minimum_out_raw: dex.amountOut,
        review: {
          side,
          token_address: pair.address,
          slippage_bps: slippageBps,
        },
        issues: [],
        steps: [],
      });

      if (!publicClient) {
        throw new Error("RPC client unavailable");
      }

      // Native ETH - MetaMask pays `value`; no ERC-20 approve.
      if (!isNativeEthAddress(tokenIn)) {
        const allowance = await publicClient.readContract({
          address: tokenIn,
          abi: erc20Abi,
          functionName: "allowance",
          args: [address as Address, dex.router],
        });

        if (allowance < BigInt(dex.amountIn)) {
          setStatus("approving");
          const approveHash = await writeContractAsync({
            address: tokenIn,
            abi: erc20Abi,
            functionName: "approve",
            args: [dex.router, maxUint256],
            chainId: base.id,
          });
          await publicClient.waitForTransactionReceipt({ hash: approveHash });
        }
      }

      setStatus("swapping");
      const nativeValue = isNativeEthAddress(tokenIn)
        ? BigInt(dex.value || dex.amountIn || "0")
        : BigInt(dex.value || "0");
      const hash = await sendTransactionAsync({
        to: dex.router,
        data: dex.data,
        value: nativeValue,
        chainId: base.id,
      });

      setTxHash(hash);
      setStatus("confirming");
      setResult({
        hash,
        expectedOutRaw: dex.amountOut,
        minimumOutRaw: dex.amountOut,
      });
      recordSuccess({
        address,
        pair,
        side,
        usdAmount,
        expectedOut: dex.amountOut,
        hash,
      });
      // Stay on confirming until receipt lands; UI promotes to success card
      setStatus("success");
    },
    [
      address,
      chainId,
      isConnected,
      pair,
      publicClient,
      sendTransactionAsync,
      switchChainAsync,
      writeContractAsync,
    ],
  );

  const executeO1 = useCallback(
    async (
      side: SwapSide,
      usdAmount: number,
      slippagePct: number,
      opts?: {
        amountInRaw?: string;
        settlementToken?: string;
        /** Internal: already fell back from ETH settlement. */
        stockFallback?: boolean;
      },
    ) => {
      if (!isConnected || !address) {
        throw new Error("Connect a wallet on Base to trade");
      }

      if (Number(chainId) !== base.id) {
        await switchChainAsync({ chainId: base.id });
      }

      let settlementToken = opts?.settlementToken;
      let payEth =
        side === "buy" &&
        Boolean(settlementToken) &&
        /^0x0{40}$/i.test(settlementToken!);

      let amountInRaw = opts?.amountInRaw
        ? opts.amountInRaw
        : payEth
          ? (() => {
              throw new Error(
                "ETH amount missing. Refresh the page and enter a USD amount again.",
              );
            })()
          : usdToAmountInRaw(pair, side, usdAmount).amountInRaw;
      const slippageBps = Math.round(slippagePct * 100);

      setStatus("quoting");
      let q: SwapQuote;
      try {
        ({ quote: q } = await postJson<{ quote: SwapQuote }>(
          "/api/swaps/quote",
          {
            wallet: address,
            tokenAddress: pair.address,
            side,
            amountInRaw,
            slippageBps,
            ...(settlementToken ? { settlementToken } : {}),
          },
        ));
      } catch (quoteErr) {
        // ETH→stock→token often fails quote protection (tiny size / after cancel).
        // Fall back once to paired-asset (stock) settlement.
        const qMsg =
          quoteErr instanceof Error ? quoteErr.message : String(quoteErr);
        if (payEth && isQuoteProtectionError(qMsg) && !opts?.stockFallback) {
          settlementToken = undefined;
          payEth = false;
          amountInRaw = usdToAmountInRaw(pair, side, usdAmount).amountInRaw;
          ({ quote: q } = await postJson<{ quote: SwapQuote }>(
            "/api/swaps/quote",
            {
              wallet: address,
              tokenAddress: pair.address,
              side,
              amountInRaw,
              slippageBps,
            },
          ));
        } else {
          throw quoteErr;
        }
      }
      setQuote(q);

      const blocking = (q.issues || []).filter((i) => i.severity === "blocking");
      if (blocking.length) {
        const bal = blocking.find((i) => i.code.includes("balance"));
        if (bal) {
          throw new Error(
            side === "buy"
              ? payEth
                ? "Insufficient ETH on Base. Add ETH to your wallet for this buy (covers the swap + gas)."
                : `Insufficient ${pair.stockSymbol} balance. Fund your wallet with the stock token on Base, or pay with ETH.`
              : `Insufficient ${pair.symbol} balance to sell.`,
          );
        }
        throw new Error(
          blocking[0]?.detail || blocking[0]?.code || "Trade blocked",
        );
      }

      const quality = q.review?.quote_quality?.state;
      const riskAcknowledged = quality === "acknowledgement_required";

      const permit2Signature = await runSteps(q.steps || []);

      setStatus("preparing");
      let prepared;
      try {
        ({ prepared } = await postJson<{
          prepared: import("@/lib/types").SwapPrepare;
        }>("/api/swaps/prepare", {
          quoteId: q.quote_id,
          wallet: address,
          permit2Signature,
          riskAcknowledged,
        }));
      } catch (prepErr) {
        const code = (prepErr as Error & { code?: string }).code;
        if (code === "approval_not_confirmed") {
          await wait(4000);
          ({ prepared } = await postJson<{
            prepared: import("@/lib/types").SwapPrepare;
          }>("/api/swaps/prepare", {
            quoteId: q.quote_id,
            wallet: address,
            permit2Signature,
            riskAcknowledged,
          }));
        } else {
          throw prepErr;
        }
      }

      const prepBlocking = (prepared.issues || []).filter(
        (i) => i.severity === "blocking",
      );
      if (prepBlocking.length) {
        throw new Error(
          prepBlocking[0]?.detail ||
            prepBlocking[0]?.code ||
            "Prepare blocked",
        );
      }

      const prepTxSteps = (prepared.steps || []).filter(
        (s) => s.kind === "transaction",
      );
      const swapStep =
        prepTxSteps[prepTxSteps.length - 1] ||
        prepared.steps?.find((s) => s.kind === "transaction");

      if (!swapStep || swapStep.kind !== "transaction") {
        const sig = await runSteps(prepared.steps || []);
        if (sig && !permit2Signature) {
          ({ prepared } = await postJson<{
            prepared: import("@/lib/types").SwapPrepare;
          }>("/api/swaps/prepare", {
            quoteId: q.quote_id,
            wallet: address,
            permit2Signature: sig,
            riskAcknowledged,
          }));
        }
      }

      const execStep = (prepared.steps || []).find(
        (s) => s.kind === "transaction" && s.transaction?.data,
      );
      if (!execStep || execStep.kind !== "transaction") {
        throw new Error("No executable swap transaction returned");
      }

      const txSteps = (prepared.steps || []).filter(
        (s): s is Extract<SwapStep, { kind: "transaction" }> =>
          s.kind === "transaction",
      );

      for (let i = 0; i < txSteps.length; i++) {
        const step = txSteps[i]!;
        const isLast = i === txSteps.length - 1;
        setStatus(isLast ? "swapping" : "approving");
        const hash = await sendTransactionAsync({
          to: step.transaction.to as `0x${string}`,
          data: step.transaction.data,
          value: BigInt(step.transaction.value || "0"),
          chainId: base.id,
        });
        if (!isLast) {
          await wait(2500);
        } else {
          setTxHash(hash);
          setStatus("confirming");
          const expectedOut =
            prepared.refreshed_expected_out_raw || q.expected_out_raw;
          setResult({
            hash,
            expectedOutRaw: expectedOut,
            minimumOutRaw: prepared.minimum_out_raw || q.minimum_out_raw,
          });
          recordSuccess({
            address,
            pair,
            side,
            usdAmount,
            expectedOut,
            hash,
          });
          setStatus("success");
        }
      }
    },
    [
      address,
      chainId,
      isConnected,
      pair,
      runSteps,
      sendTransactionAsync,
      switchChainAsync,
    ],
  );

  const execute = useCallback(
    async (
      side: SwapSide,
      usdAmount: number,
      slippagePct: number,
      opts?: { amountInRaw?: string; settlementToken?: string },
    ) => {
      setError(null);
      setResult(null);
      setTxHash(undefined);

      try {
        if (isExternalPair(pair)) {
          await executeDex(side, usdAmount, slippagePct, opts);
        } else {
          await executeO1(side, usdAmount, slippagePct, opts);
        }
      } catch (e) {
        const msg = friendlyTradeError(e, pair.stockSymbol);
        setError(msg);
        setStatus("error");
        trackEvent("trade_fail", {
          symbol: pair.symbol,
          source: pair.source ?? "o1",
        });
      }
    },
    [executeDex, executeO1, pair],
  );

  return {
    status,
    error,
    quote,
    result,
    txHash,
    receipt,
    execute,
    reset,
    isBusy: !["idle", "success", "error"].includes(status),
  };
}

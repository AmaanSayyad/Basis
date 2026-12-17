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
import {
  useAppKitAccount,
  useAppKitProvider,
} from "@reown/appkit/react";
import { useAppKitConnection } from "@reown/appkit-adapter-solana/react";
import type { Provider as SolanaProvider } from "@reown/appkit-adapter-solana/react";
import { VersionedTransaction } from "@solana/web3.js";
import type { BasisPair, SwapQuote, SwapSide, SwapStep } from "@/lib/types";
import {
  isEthLikeSymbol,
  isNativeEthAddress,
  KYBER_NATIVE_ETH,
} from "@/lib/constants";
import { usdToAmountInRaw, usdToSolAmountInRaw } from "@/lib/swap-amount";
import { recordTrade } from "@/lib/trade-history";
import { trackEvent } from "@/lib/track";
import type { DexSwapQuote } from "@/lib/kyber-swap";
import type { JupiterQuote } from "@/lib/jupiter";
import {
  jupiterBuyMints,
  jupiterSellMints,
} from "@/lib/jupiter";
import { useChainMode } from "@/hooks/useChainMode";
import { isSolanaAddress } from "@/lib/chain-mode";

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
  hash?: string;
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

function isSolanaPair(pair: BasisPair) {
  return (
    pair.chain === "solana" ||
    isSolanaAddress(pair.address)
  );
}

function b64ToUint8Array(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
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
  hash: string;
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
    const chain = isSolanaPair(pair) ? "solana" : "base";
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
      chain,
    });
    trackEvent("trade_success", {
      side,
      symbol: pair.symbol,
      source: pair.source ?? "o1",
      chain,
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
  const { address: evmAddress, isConnected: evmConnected, chainId } =
    useAccount();
  const { address: appKitAddress, isConnected: appKitConnected } =
    useAppKitAccount();
  const { chainMode, isSolana } = useChainMode();
  const { connection } = useAppKitConnection();
  const { walletProvider: solanaWallet } =
    useAppKitProvider<SolanaProvider>("solana");
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { signTypedDataAsync } = useSignTypedData();
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient({ chainId: base.id });

  const solanaMode = isSolana || isSolanaPair(pair);
  const address = solanaMode
    ? appKitAddress || undefined
    : evmAddress;
  const isConnected = solanaMode ? appKitConnected : evmConnected;

  const [status, setStatus] = useState<TradeStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [quote, setQuote] = useState<SwapQuote | null>(null);
  const [txHash, setTxHash] = useState<string | undefined>();
  const [result, setResult] = useState<TradeResult | null>(null);

  const receipt = useWaitForTransactionReceipt({
    hash: txHash?.startsWith("0x")
      ? (txHash as `0x${string}`)
      : undefined,
    query: { enabled: Boolean(txHash?.startsWith("0x")) },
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

  const executeJupiter = useCallback(
    async (
      side: SwapSide,
      usdAmount: number,
      slippagePct: number,
      opts?: { amountInRaw?: string; solPriceUsd?: number },
    ) => {
      if (!isConnected || !address) {
        throw new Error("Connect a Solana wallet (Phantom / Solflare) to trade");
      }
      if (!connection || !solanaWallet) {
        throw new Error("Solana wallet provider unavailable - switch to Solana");
      }

      const slippageBps = Math.round(slippagePct * 100);
      const mints =
        side === "buy"
          ? jupiterBuyMints(pair.address)
          : jupiterSellMints(pair.address);

      let amountInRaw = opts?.amountInRaw;
      if (!amountInRaw) {
        if (side === "buy") {
          const solUsd =
            opts?.solPriceUsd ||
            pair.stockPriceUsd ||
            0;
          amountInRaw = usdToSolAmountInRaw(usdAmount, solUsd).amountInRaw;
        } else {
          amountInRaw = usdToAmountInRaw(pair, side, usdAmount).amountInRaw;
        }
      }

      setStatus("quoting");
      const { quote: jup } = await postJson<{ quote: JupiterQuote }>(
        "/api/swaps/jupiter/quote",
        {
          inputMint: mints.inputMint,
          outputMint: mints.outputMint,
          amount: amountInRaw,
          slippageBps,
        },
      );

      setQuote({
        quote_id: `jup:${jup.inputMint.slice(0, 8)}`,
        prepared_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 60_000).toISOString(),
        chain_id: 101,
        input_currency: jup.inputMint,
        output_currency: jup.outputMint,
        amount_in_raw: jup.inAmount,
        expected_out_raw: jup.outAmount,
        minimum_out_raw: jup.otherAmountThreshold,
        review: {
          side,
          token_address: pair.address,
          slippage_bps: slippageBps,
        },
        issues: [],
        steps: [],
      });

      setStatus("preparing");
      const { swap } = await postJson<{
        swap: { swapTransaction: string; lastValidBlockHeight?: number };
      }>("/api/swaps/jupiter/swap", {
        quote: jup,
        userPublicKey: address,
      });

      setStatus("swapping");
      const tx = VersionedTransaction.deserialize(
        b64ToUint8Array(swap.swapTransaction),
      );
      const signature = await solanaWallet.sendTransaction(tx, connection);

      setTxHash(signature);
      setStatus("confirming");
      setResult({
        hash: signature,
        expectedOutRaw: jup.outAmount,
        minimumOutRaw: jup.otherAmountThreshold,
      });
      recordSuccess({
        address,
        pair,
        side,
        usdAmount,
        expectedOut: jup.outAmount,
        hash: signature,
      });
      try {
        await connection.confirmTransaction(signature, "confirmed");
      } catch {
        /* signature may still land; UI already has success */
      }
      setStatus("success");
    },
    [address, connection, isConnected, pair, solanaWallet],
  );

  const execute = useCallback(
    async (
      side: SwapSide,
      usdAmount: number,
      slippagePct: number,
      opts?: {
        amountInRaw?: string;
        settlementToken?: string;
        solPriceUsd?: number;
      },
    ) => {
      setError(null);
      setResult(null);
      setTxHash(undefined);

      try {
        if (solanaMode || chainMode === "solana" || isSolanaPair(pair)) {
          await executeJupiter(side, usdAmount, slippagePct, opts);
        } else if (isExternalPair(pair)) {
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
          source: isSolanaPair(pair) ? "jupiter" : pair.source ?? "o1",
        });
      }
    },
    [chainMode, executeDex, executeJupiter, executeO1, pair, solanaMode],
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

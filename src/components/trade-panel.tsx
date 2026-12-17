"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Zap,
} from "lucide-react";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitNetwork,
} from "@reown/appkit/react";
import { useBalance } from "wagmi";
import { formatUnits, type Address } from "viem";
import type { BasisPair } from "@/lib/types";
import { isEthLikeSymbol, NATIVE_ETH_ADDRESS } from "@/lib/constants";
import { formatUsd, cn, shortAddr } from "@/lib/utils";
import {
  formatRawAmount,
  pctOfBalanceToRaw,
  usdToAmountInRaw,
  usdToEthAmountInRaw,
} from "@/lib/swap-amount";
import { useSwapTrade, type TradeStatus } from "@/hooks/useSwapTrade";
import { BasisMeter } from "./basis-meter";
import { PairAvatar } from "./pair-avatar";

const USD_PRESETS = [25, 50, 100, 250, 500];
const PCT_PRESETS = [25, 50, 75, 100];
const SLIP_OPTS = [0.5, 1, 2, 3];
const BASE_CHAIN_ID = 8453;

type PayAsset = "eth" | "stock";

function statusLabel(status: TradeStatus, side: "buy" | "sell", symbol: string) {
  switch (status) {
    case "quoting":
      return "Getting quote…";
    case "approving":
      return "Approve in wallet…";
    case "signing":
      return "Sign permit…";
    case "preparing":
      return "Preparing…";
    case "swapping":
      return side === "buy" ? `Confirm buy…` : `Confirm sell…`;
    case "confirming":
      return "Waiting for Base…";
    case "success":
      return "Done on Base";
    default:
      return side === "buy" ? `Buy ${symbol}` : `Sell ${symbol}`;
  }
}

const FLOW_STEPS = [
  { id: "quoting", label: "Quote" },
  { id: "approving", label: "Approve" },
  { id: "swapping", label: "Sign" },
  { id: "confirming", label: "Confirm" },
] as const;

function flowStepIndex(status: TradeStatus): number {
  switch (status) {
    case "quoting":
    case "preparing":
      return 0;
    case "approving":
    case "signing":
      return 1;
    case "swapping":
      return 2;
    case "confirming":
    case "success":
      return 3;
    default:
      return -1;
  }
}

export function TradePanel({ pair }: { pair: BasisPair }) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [payAsset, setPayAsset] = useState<PayAsset>("eth");
  const [inputMode, setInputMode] = useState<"usd" | "pct">("usd");
  const [usdAmount, setUsdAmount] = useState(50);
  const [pctAmount, setPctAmount] = useState(50);
  const [slippage, setSlippage] = useState(1);
  const [customSlip, setCustomSlip] = useState(false);
  const [slipDraft, setSlipDraft] = useState("1");
  const [ethPriceUsd, setEthPriceUsd] = useState(0);
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { chainId } = useAppKitNetwork();
  const { status, error, quote, result, txHash, receipt, execute, reset, isBusy } =
    useSwapTrade(pair);

  const onBase = Number(chainId) === BASE_CHAIN_ID;
  const external =
    pair.source === "dexscreener" || pair.market === "external";
  /** External WETH/ETH pairs settle as native ETH in MetaMask (no wrap). */
  const externalPayEth =
    external && side === "buy" && isEthLikeSymbol(pair.stockSymbol);
  const payWithEth =
    (side === "buy" && payAsset === "eth" && !external) || externalPayEth;
  const confirmedOnChain =
    status === "success" &&
    (receipt.isSuccess || receipt.data?.status === "success");
  const receiptFailed =
    status === "success" &&
    (receipt.isError || receipt.data?.status === "reverted");
  const activeFlow = flowStepIndex(status);

  const tokenInAddress = (
    side === "buy" ? pair.stockAddress : pair.address
  ) as Address | undefined;
  const tokenInDecimals = payWithEth
    ? 18
    : side === "buy"
      ? (pair.stockDecimals ?? 8)
      : (pair.decimals ?? 18);
  const tokenInPrice = payWithEth
    ? ethPriceUsd
    : side === "buy"
      ? pair.stockPriceUsd
      : pair.priceUsd;
  const tokenInSymbol = payWithEth
    ? "ETH"
    : side === "buy"
      ? pair.stockSymbol
      : pair.symbol;

  const { data: stockBal } = useBalance({
    address: address as Address | undefined,
    token: tokenInAddress,
    chainId: BASE_CHAIN_ID,
    query: {
      enabled: Boolean(
        isConnected && address && tokenInAddress && !payWithEth,
      ),
      refetchInterval: 12_000,
    },
  });

  const { data: ethBal } = useBalance({
    address: address as Address | undefined,
    chainId: BASE_CHAIN_ID,
    query: {
      enabled: Boolean(isConnected && address && payWithEth),
      refetchInterval: 12_000,
    },
  });

  const bal = payWithEth ? ethBal : stockBal;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/prices/eth");
        if (!res.ok) return;
        const json = (await res.json()) as { priceUsd?: number };
        if (!cancelled && json.priceUsd && json.priceUsd > 0) {
          setEthPriceUsd(json.priceUsd);
        }
      } catch {
        /* keep last / zero */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const balanceUnits = useMemo(() => {
    if (!bal) return 0;
    try {
      return Number(formatUnits(bal.value, bal.decimals ?? tokenInDecimals));
    } catch {
      return 0;
    }
  }, [bal, tokenInDecimals]);

  const balanceUsd = balanceUnits * (tokenInPrice || 0);

  // Sell defaults to % of bag; buy stays in USD
  useEffect(() => {
    setInputMode(side === "sell" ? "pct" : "usd");
    if (side === "sell") setPayAsset("stock");
    reset();
  }, [side]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    reset();
  }, [payAsset]); // eslint-disable-line react-hooks/exhaustive-deps

  // ETH→stock route blocked - flip Pay with to the paired stock so retry works.
  useEffect(() => {
    if (
      !error ||
      payAsset !== "eth" ||
      side !== "buy" ||
      external
    ) {
      return;
    }
    const lower = error.toLowerCase();
    if (
      lower.includes("quote protection") ||
      lower.includes("paired-asset") ||
      lower.includes("eth route unavailable") ||
      lower.includes(`switch pay with to ${pair.stockSymbol.toLowerCase()}`)
    ) {
      setPayAsset("stock");
    }
  }, [error, payAsset, side, external, pair.stockSymbol]);

  const pctRaw = useMemo(() => {
    if (inputMode !== "pct" || !bal?.value || !(pctAmount > 0)) return null;
    try {
      return pctOfBalanceToRaw(
        bal.value,
        pctAmount,
        bal.decimals ?? tokenInDecimals,
        tokenInSymbol,
      );
    } catch {
      return null;
    }
  }, [inputMode, bal, pctAmount, tokenInDecimals, tokenInSymbol]);

  const amount = useMemo(() => {
    if (inputMode === "usd") return Math.max(0, usdAmount);
    if (pctRaw && tokenInPrice > 0) {
      try {
        const units = Number(
          formatUnits(BigInt(pctRaw.amountInRaw), bal?.decimals ?? tokenInDecimals),
        );
        return units * tokenInPrice;
      } catch {
        /* fall through */
      }
    }
    if (!(balanceUsd > 0) || !(pctAmount > 0)) return 0;
    const effective = pctAmount >= 100 ? 99.5 : Math.min(pctAmount, 100);
    return (balanceUsd * effective) / 100;
  }, [
    inputMode,
    usdAmount,
    pctRaw,
    tokenInPrice,
    bal?.decimals,
    tokenInDecimals,
    balanceUsd,
    pctAmount,
  ]);

  const inputPreview = useMemo(() => {
    try {
      if (pctRaw) {
        return {
          amountInRaw: pctRaw.amountInRaw,
          humanIn: pctRaw.humanIn,
          humanUnit: pctRaw.humanUnit,
        };
      }
      if (!(amount > 0)) return null;
      if (payWithEth) {
        return usdToEthAmountInRaw(amount, ethPriceUsd);
      }
      return usdToAmountInRaw(pair, side, amount);
    } catch {
      return null;
    }
  }, [pctRaw, pair, side, amount, payWithEth, ethPriceUsd]);

  const estOut = useMemo(() => {
    const raw = result?.expectedOutRaw || quote?.expected_out_raw;
    if (raw) {
      if (side === "buy") {
        return formatRawAmount(raw, pair.decimals ?? 18, 2);
      }
      return formatRawAmount(raw, pair.stockDecimals ?? 8, 6);
    }
    if (!(amount > 0)) return "0";
    if (side === "buy") {
      return (amount / (pair.priceUsd || 1)).toLocaleString(undefined, {
        maximumFractionDigits: 2,
      });
    }
    return (amount / (pair.stockPriceUsd || 1)).toLocaleString(undefined, {
      maximumFractionDigits: 6,
    });
  }, [result, quote, side, pair, amount]);

  const needsMoreBalance =
    isConnected &&
    inputMode === "usd" &&
    amount > 0 &&
    amount > balanceUsd * 1.001;

  const ethPriceReady = !payWithEth || ethPriceUsd > 0;

  const cta = (() => {
    if (!isConnected) return "Connect wallet";
    if (!onBase) return "Switch to Base";
    if (payWithEth && !ethPriceReady) return "Loading ETH price…";
    if (needsMoreBalance) return `Need more ${tokenInSymbol}`;
    if (isBusy || status === "success") {
      return statusLabel(status, side, pair.symbol);
    }
    return statusLabel("idle", side, pair.symbol);
  })();

  return (
    <div className="panel-strong flex flex-col rounded-3xl">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <PairAvatar
            symbol={pair.symbol}
            stockSymbol={pair.stockSymbol}
            imageUrl={pair.imageUrl}
            size="sm"
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white">
              {pair.symbol}
              <span className="text-[var(--steel)]"> /{pair.stockSymbol}</span>
            </div>
            <div className="text-[10px] text-[var(--steel)]">
              {isConnected
                ? onBase
                  ? "Ready to trade on Base"
                  : "Switch to Base in the navbar"
                : "Connect wallet in the navbar"}
            </div>
          </div>
        </div>
        {pair.tax && (
          <span className="rounded bg-[rgba(255,92,122,0.15)] px-2 py-0.5 text-[10px] font-bold text-[var(--ask)]">
            TAX
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black p-1">
          {(["buy", "sell"] as const).map((s) => (
            <button
              key={s}
              type="button"
              disabled={isBusy}
              onClick={() => setSide(s)}
              className={cn(
                "rounded-xl py-2.5 text-sm font-semibold capitalize transition",
                side === s && s === "buy" && "bg-[var(--base-blue-ui)] text-white",
                side === s && s === "sell" && "bg-[var(--ask)] text-white",
                side !== s && "text-[var(--fog)] hover:text-white",
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {external ? (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--signal-dim)]/40 px-3.5 py-2.5">
            <p className="text-[11px] leading-relaxed text-[var(--fog)]">
              {externalPayEth
                ? "MetaMask pays ETH on Base. Confirm the swap in your wallet - nothing else to set up."
                : "Routes on Base DEXes. Confirm approve + swap in MetaMask."}
            </p>
          </div>
        ) : (
          <BasisMeter
            bps={pair.basisBps}
            stockSymbol={pair.stockSymbol}
            size="md"
            showScale
          />
        )}

        {!external && side === "buy" && (
          <div>
            <div className="mb-2 text-[11px] text-[var(--steel)]">Pay with</div>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black p-1">
              {(
                [
                  { id: "eth" as const, label: "ETH" },
                  { id: "stock" as const, label: pair.stockSymbol },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => setPayAsset(opt.id)}
                  className={cn(
                    "rounded-xl py-2 text-sm font-semibold transition",
                    payAsset === opt.id
                      ? "bg-white/10 text-white"
                      : "text-[var(--fog)] hover:text-white",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {payAsset === "eth" && (
              <p className="mt-2 text-[10px] leading-relaxed text-[var(--fog)]">
                MetaMask pays ETH on Base. Route converts ETH → {pair.stockSymbol} →{" "}
                {pair.symbol} in one swap.
              </p>
            )}
          </div>
        )}

        {(isBusy || status === "success") && activeFlow >= 0 && (
          <div className="grid grid-cols-4 gap-1.5">
            {FLOW_STEPS.map((step, i) => {
              const done = i < activeFlow || status === "success";
              const current = i === activeFlow && status !== "success";
              return (
                <div key={step.id} className="min-w-0">
                  <div
                    className={cn(
                      "h-1 rounded-full transition-colors",
                      done
                        ? "bg-[var(--base-blue-ui)]"
                        : current
                          ? "bg-[var(--base-cerulean)] animate-pulse"
                          : "bg-white/10",
                    )}
                  />
                  <div
                    className={cn(
                      "mt-1.5 truncate text-center text-[9px] font-medium uppercase tracking-wide",
                      done || current
                        ? "text-[var(--base-cerulean)]"
                        : "text-[var(--steel)]",
                    )}
                  >
                    {step.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Amount: USD or % of wallet */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-[var(--steel)]">
            <span>You {side === "buy" ? "pay" : "sell"}</span>
            <div className="flex items-center gap-2">
              {isConnected && (
                <span className="mono text-[10px] text-[var(--fog)]">
                  bal {balanceUnits > 0
                    ? `${balanceUnits.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${tokenInSymbol}`
                    : `0 ${tokenInSymbol}`}
                </span>
              )}
              <div className="flex rounded-full border border-[var(--line)] bg-black p-0.5">
                {(["usd", "pct"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setInputMode(m);
                      reset();
                    }}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide transition",
                      inputMode === m
                        ? "bg-white/10 text-white"
                        : "text-[var(--steel)] hover:text-white",
                    )}
                  >
                    {m === "usd" ? "$" : "%"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {inputMode === "usd" ? (
            <>
              <div className="flex items-center rounded-2xl border border-[var(--line)] bg-black px-4 focus-within:border-[var(--base-blue-ui)]">
                <span className="text-lg text-[var(--steel)]">$</span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={usdAmount || ""}
                  disabled={isBusy}
                  placeholder="0"
                  onChange={(e) => {
                    setUsdAmount(Number(e.target.value) || 0);
                    reset();
                  }}
                  className="mono w-full bg-transparent py-3 pl-1.5 text-xl font-semibold outline-none disabled:opacity-60 sm:py-3.5 sm:text-2xl"
                />
                <span className="shrink-0 text-xs font-medium text-[var(--steel)]">
                  USD
                </span>
              </div>
              {inputPreview && (
                <div className="mt-1.5 mono text-[10px] text-[var(--fog)]">
                  ≈ {inputPreview.humanIn} {inputPreview.humanUnit}
                </div>
              )}
              <div className="mt-2.5 flex gap-1.5">
                {USD_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setUsdAmount(p);
                      reset();
                    }}
                    className={cn(
                      "flex-1 rounded-full border py-1.5 text-[11px] mono transition",
                      usdAmount === p
                        ? "border-[var(--base-blue-ui)] bg-[var(--signal-dim)] text-white"
                        : "border-[var(--line)] text-[var(--fog)] hover:border-white/20 hover:text-white",
                    )}
                  >
                    ${p}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center rounded-2xl border border-[var(--line)] bg-black px-4 focus-within:border-[var(--base-blue-ui)]">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={pctAmount || ""}
                  disabled={isBusy}
                  placeholder="0"
                  onChange={(e) => {
                    const v = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                    setPctAmount(v);
                    reset();
                  }}
                  className="mono w-full bg-transparent py-3 text-xl font-semibold outline-none disabled:opacity-60 sm:py-3.5 sm:text-2xl"
                />
                <span className="shrink-0 text-xs font-medium text-[var(--steel)]">
                  %
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 mono text-[10px] text-[var(--fog)]">
                <span>≈ {formatUsd(amount)}</span>
                {inputPreview && (
                  <span>
                    · {inputPreview.humanIn} {inputPreview.humanUnit}
                  </span>
                )}
                {pctAmount >= 100 && pctRaw && (
                  <span className="text-[var(--base-cerulean)]">
                    Max uses {pctRaw.effectivePct}% to clear
                  </span>
                )}
                {!isConnected && (
                  <span className="text-[var(--steel)]">Connect to use wallet %</span>
                )}
                {isConnected && balanceUsd <= 0 && (
                  <span className="text-[var(--ask)]">
                    No {tokenInSymbol} balance
                  </span>
                )}
              </div>
              <div className="mt-2.5 flex gap-1.5">
                {PCT_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setPctAmount(p);
                      reset();
                    }}
                    className={cn(
                      "flex-1 rounded-full border py-1.5 text-[11px] mono transition",
                      pctAmount === p
                        ? "border-[var(--base-blue-ui)] bg-[var(--signal-dim)] text-white"
                        : "border-[var(--line)] text-[var(--fog)] hover:border-white/20 hover:text-white",
                    )}
                  >
                    {p === 100 ? "Max" : `${p}%`}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-black/50 px-4 py-3">
          <div className="text-[11px] text-[var(--steel)]">
            You receive (est.)
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="mono text-xl font-semibold tracking-tight text-white">
              {estOut}
            </span>
            <span className="text-sm font-medium text-[var(--fog)]">
              {side === "buy" ? pair.symbol : pair.stockSymbol}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <Meta label="Mark" value={formatUsd(pair.priceUsd)} />
          <Meta
            label={`${pair.stockSymbol} spot`}
            value={
              pair.stockPriceUsd > 0 ? formatUsd(pair.stockPriceUsd) : "-"
            }
          />
          <Meta label="Liquidity" value={formatUsd(pair.liquidityUsd)} />
          <Meta
            label="Quoted in"
            value={
              payWithEth
                ? `ETH → ${pair.stockSymbol}`
                : pair.stockSymbol
            }
          />
        </div>

        {/* Slippage + custom */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-[var(--steel)]">Slippage</span>
          <div className="flex flex-wrap items-center gap-1">
            {SLIP_OPTS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setCustomSlip(false);
                  setSlippage(s);
                  setSlipDraft(String(s));
                  reset();
                }}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] mono transition",
                  !customSlip && slippage === s
                    ? "bg-white/10 text-white"
                    : "text-[var(--steel)] hover:text-white",
                )}
              >
                {s}%
              </button>
            ))}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                setCustomSlip(true);
                reset();
              }}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] mono transition",
                customSlip
                  ? "bg-white/10 text-white"
                  : "text-[var(--steel)] hover:text-white",
              )}
            >
              Custom
            </button>
            {customSlip && (
              <div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-black px-2 py-0.5">
                <input
                  type="number"
                  min={0.1}
                  max={50}
                  step="0.1"
                  value={slipDraft}
                  disabled={isBusy}
                  onChange={(e) => {
                    setSlipDraft(e.target.value);
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n > 0) {
                      setSlippage(Math.min(50, n));
                      reset();
                    }
                  }}
                  className="mono w-10 bg-transparent text-right text-[11px] outline-none"
                />
                <span className="text-[10px] text-[var(--steel)]">%</span>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-[rgba(255,92,122,0.35)] bg-[rgba(255,92,122,0.08)] px-3.5 py-3 text-xs leading-relaxed text-[var(--ask)]">
            {error}
          </div>
        )}

        {status === "success" && txHash ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border border-[var(--base-blue-ui)]/40 bg-gradient-to-b from-[var(--signal-dim)] to-black/40"
          >
            <div className="flex items-start gap-3 px-4 pt-4 pb-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--base-blue-ui)] text-white shadow-[0_0_24px_var(--glow)]">
                {confirmedOnChain ? (
                  <CheckCircle2 size={20} />
                ) : receiptFailed ? (
                  <Zap size={18} />
                ) : (
                  <Loader2 size={18} className="animate-spin" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-white">
                  {receiptFailed
                    ? "Transaction reverted"
                    : confirmedOnChain
                      ? side === "buy"
                        ? `Bought ${pair.symbol}`
                        : `Sold ${pair.symbol}`
                      : "Submitted on Base"}
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--fog)]">
                  {receiptFailed
                    ? "Check Basescan for the revert reason."
                    : confirmedOnChain
                      ? `Est. ${estOut} ${side === "buy" ? pair.symbol : pair.stockSymbol}`
                      : "Waiting for the block to confirm…"}
                </p>
              </div>
            </div>

            <div className="mx-4 mb-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-black/50 px-3 py-2">
              <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--steel)]">
                Tx
              </span>
              <a
                href={`https://basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
                className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--base-cerulean)] hover:text-white"
              >
                {shortAddr(txHash)}
                <ExternalLink size={11} />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[var(--line)] p-3">
              <a
                href={`https://basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--base-blue-ui)] py-2.5 text-xs font-semibold text-white transition hover:brightness-110"
              >
                Basescan
                <ArrowUpRight size={13} />
              </a>
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-[var(--line)] bg-white/[0.04] py-2.5 text-xs font-semibold text-white transition hover:border-[var(--line-strong)] hover:bg-white/[0.07]"
              >
                Trade again
              </button>
            </div>
          </motion.div>
        ) : (
          <>
            <motion.button
              type="button"
              whileHover={isBusy ? undefined : { scale: 1.01 }}
              whileTap={isBusy ? undefined : { scale: 0.99 }}
              disabled={
                isBusy ||
                (isConnected && amount <= 0) ||
                needsMoreBalance ||
                (isConnected && !ethPriceReady)
              }
              onClick={() => {
                if (!isConnected) {
                  open({ view: "Connect" });
                  return;
                }
                if (needsMoreBalance) return;
                const amountInRaw =
                  pctRaw?.amountInRaw || inputPreview?.amountInRaw;
                void execute(side, amount, slippage, {
                  ...(amountInRaw ? { amountInRaw } : {}),
                  ...(payWithEth
                    ? { settlementToken: NATIVE_ETH_ADDRESS }
                    : {}),
                });
              }}
              className={cn(
                "inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-55",
                side === "buy"
                  ? "bg-[var(--base-blue-ui)] text-white shadow-[0_0_28px_var(--glow)]"
                  : "bg-[var(--ask)] text-white",
              )}
            >
              {isBusy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Zap size={16} />
              )}
              {cta}
            </motion.button>

            <p className="text-center text-[10px] leading-relaxed text-[var(--steel)]">
              {side === "buy"
                ? payWithEth
                  ? externalPayEth
                    ? `Pays ETH from MetaMask on Base → ${pair.symbol}`
                    : `Pays ETH on Base · routes ETH → ${pair.stockSymbol} → ${pair.symbol}`
                  : `Pays ${pair.stockSymbol} from your wallet on Base`
                : `Returns ${pair.stockSymbol} to your wallet on Base`}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[var(--steel)]">{label}</span>
      <span className="mono text-white">{value}</span>
    </div>
  );
}

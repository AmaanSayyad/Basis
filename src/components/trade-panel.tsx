"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Zap } from "lucide-react";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitNetwork,
} from "@reown/appkit/react";
import { useBalance } from "wagmi";
import { formatUnits, type Address } from "viem";
import type { BasisPair } from "@/lib/types";
import { formatUsd, cn, shortAddr } from "@/lib/utils";
import { formatRawAmount, usdToAmountInRaw } from "@/lib/swap-amount";
import { useSwapTrade, type TradeStatus } from "@/hooks/useSwapTrade";
import { BasisMeter } from "./basis-meter";
import { PairAvatar } from "./pair-avatar";

const USD_PRESETS = [25, 50, 100, 250, 500];
const PCT_PRESETS = [25, 50, 75, 100];
const SLIP_OPTS = [0.5, 1, 2, 3];
const BASE_CHAIN_ID = 8453;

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
      return "Confirming…";
    case "success":
      return "Submitted";
    default:
      return side === "buy" ? `Buy ${symbol}` : `Sell ${symbol}`;
  }
}

export function TradePanel({ pair }: { pair: BasisPair }) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [inputMode, setInputMode] = useState<"usd" | "pct">("usd");
  const [usdAmount, setUsdAmount] = useState(50);
  const [pctAmount, setPctAmount] = useState(50);
  const [slippage, setSlippage] = useState(1);
  const [customSlip, setCustomSlip] = useState(false);
  const [slipDraft, setSlipDraft] = useState("1");
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { chainId } = useAppKitNetwork();
  const { status, error, quote, result, txHash, execute, reset, isBusy } =
    useSwapTrade(pair);

  const onBase = Number(chainId) === BASE_CHAIN_ID;

  const tokenInAddress = (
    side === "buy" ? pair.stockAddress : pair.address
  ) as Address | undefined;
  const tokenInDecimals =
    side === "buy" ? (pair.stockDecimals ?? 8) : (pair.decimals ?? 18);
  const tokenInPrice =
    side === "buy" ? pair.stockPriceUsd : pair.priceUsd;
  const tokenInSymbol = side === "buy" ? pair.stockSymbol : pair.symbol;

  const { data: bal } = useBalance({
    address: address as Address | undefined,
    token: tokenInAddress,
    chainId: BASE_CHAIN_ID,
    query: {
      enabled: Boolean(isConnected && address && tokenInAddress),
      refetchInterval: 12_000,
    },
  });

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
    reset();
  }, [side]); // eslint-disable-line react-hooks/exhaustive-deps

  const amount = useMemo(() => {
    if (inputMode === "usd") return Math.max(0, usdAmount);
    if (!(balanceUsd > 0) || !(pctAmount > 0)) return 0;
    return (balanceUsd * Math.min(pctAmount, 100)) / 100;
  }, [inputMode, usdAmount, pctAmount, balanceUsd]);

  const inputPreview = useMemo(() => {
    try {
      if (!(amount > 0)) return null;
      return usdToAmountInRaw(pair, side, amount);
    } catch {
      return null;
    }
  }, [pair, side, amount]);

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

  const cta = (() => {
    if (!isConnected) return "Connect wallet";
    if (!onBase) return "Switch to Base";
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

        <BasisMeter
          bps={pair.basisBps}
          stockSymbol={pair.stockSymbol}
          size="md"
          showScale
        />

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
                  className="mono w-full bg-transparent py-3.5 pl-1.5 text-2xl font-semibold outline-none disabled:opacity-60"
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
                  className="mono w-full bg-transparent py-3.5 text-2xl font-semibold outline-none disabled:opacity-60"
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
          <Meta label="Mark" value={formatUsd(pair.priceUsd, 6)} />
          <Meta
            label={`${pair.stockSymbol} spot`}
            value={formatUsd(pair.stockPriceUsd)}
          />
          <Meta label="Liquidity" value={formatUsd(pair.liquidityUsd)} />
          <Meta label="Quoted in" value={pair.stockSymbol} />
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
          <div className="rounded-2xl border border-[rgba(255,92,122,0.35)] bg-[rgba(255,92,122,0.08)] px-3 py-2.5 text-xs leading-relaxed text-[var(--ask)]">
            {error}
          </div>
        )}

        {status === "success" && txHash && (
          <div className="flex items-start gap-2 rounded-2xl border border-[rgba(61,255,154,0.3)] bg-[rgba(61,255,154,0.08)] px-3 py-2.5 text-xs text-[var(--bid)]">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold">Trade submitted on Base</div>
              <a
                href={`https://basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
                className="mono mt-1 block truncate text-[var(--base-cerulean)] hover:underline"
              >
                {shortAddr(txHash)} · view on Basescan
              </a>
            </div>
          </div>
        )}

        <motion.button
          type="button"
          whileHover={isBusy ? undefined : { scale: 1.01 }}
          whileTap={isBusy ? undefined : { scale: 0.99 }}
          disabled={isBusy || (isConnected && amount <= 0)}
          onClick={() => {
            if (!isConnected) {
              open({ view: "Connect" });
              return;
            }
            void execute(side, amount, slippage);
          }}
          className={cn(
            "inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-55",
            side === "buy"
              ? "bg-[var(--base-blue-ui)] text-white shadow-[0_0_28px_var(--glow)]"
              : "bg-[var(--ask)] text-white",
            status === "success" && "!bg-[var(--bid)] shadow-none",
          )}
        >
          {isBusy ? (
            <Loader2 size={16} className="animate-spin" />
          ) : status === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <Zap size={16} />
          )}
          {cta}
        </motion.button>

        {status === "success" ? (
          <button
            type="button"
            onClick={reset}
            className="text-center text-[11px] text-[var(--steel)] hover:text-white"
          >
            Place another trade
          </button>
        ) : (
          <p className="text-center text-[10px] leading-relaxed text-[var(--steel)]">
            {side === "buy"
              ? `Pays ${pair.stockSymbol} from your wallet on Base`
              : `Returns ${pair.stockSymbol} to your wallet on Base`}
          </p>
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

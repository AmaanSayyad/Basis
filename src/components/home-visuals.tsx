"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { stockLogoUrl } from "@/lib/logos";
import { cn, formatUsd } from "@/lib/utils";
import { PairAvatar } from "./pair-avatar";

/** Arc gauge + stock chip - richer than a flat bar. */
export function VisualBasisMeter() {
  return (
    <div className="relative flex h-full items-end justify-center overflow-hidden bg-black p-3">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(0,82,255,0.28),transparent_55%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
      <div className="dot-grid absolute inset-0 opacity-25" />

      <div className="relative w-full max-w-[240px] rounded-2xl border border-white/12 bg-black/70 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-md">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Image
              src={stockLogoUrl("NVDA")}
              alt=""
              width={16}
              height={16}
              className="h-4 w-4 rounded-full"
              unoptimized
            />
            <span className="text-[10px] uppercase tracking-wider text-[var(--steel)]">
              vs NVDA
            </span>
          </div>
          <span className="mono text-[10px] font-semibold text-[var(--bid)]">
            -4.8% CHEAP
          </span>
        </div>

        {/* Arc */}
        <svg viewBox="0 0 200 110" className="mx-auto h-[72px] w-full">
          <defs>
            <linearGradient id="basisArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3dff9a" />
              <stop offset="50%" stopColor="#3c8aff" />
              <stop offset="100%" stopColor="#ff5c7a" />
            </linearGradient>
          </defs>
          <path
            d="M20 95 A80 80 0 0 1 180 95"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M20 95 A80 80 0 0 1 180 95"
            fill="none"
            stroke="url(#basisArc)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="200"
            strokeDashoffset="40"
            opacity="0.9"
          />
          <motion.circle
            cx="78"
            cy="42"
            r="6"
            fill="#0052ff"
            stroke="#000"
            strokeWidth="2"
            initial={{ opacity: 0.6 }}
            animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.08, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            style={{ filter: "drop-shadow(0 0 8px rgba(0,82,255,0.8))" }}
          />
          <text
            x="100"
            y="88"
            textAnchor="middle"
            fill="#fff"
            fontSize="16"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            -480 bps
          </text>
        </svg>

        <div className="flex justify-between px-1 text-[9px] font-semibold uppercase tracking-[0.14em]">
          <span className="text-[var(--bid)]">Cheap</span>
          <span className="text-[var(--base-cerulean)]">Fair</span>
          <span className="text-[var(--ask)]">Rich</span>
        </div>
      </div>
    </div>
  );
}

/** Live flow with avatars + soft motion. */
export function VisualLiveFlow({
  pairs,
}: {
  pairs?: {
    symbol: string;
    stockSymbol: string;
    imageUrl?: string;
    mcapUsd?: number;
  }[];
}) {
  const rows =
    pairs && pairs.length > 0
      ? pairs.slice(0, 3).map((p, i) => ({
          side: i === 1 ? ("SELL" as const) : ("BUY" as const),
          symbol: p.symbol,
          stockSymbol: p.stockSymbol,
          imageUrl: p.imageUrl,
          usd: p.mcapUsd ? formatUsd(Math.max(12, (p.mcapUsd / 8000) | 0)) : "$42",
        }))
      : [
          {
            side: "BUY" as const,
            symbol: "ENERGY",
            stockSymbol: "NVDA",
            usd: "$42",
          },
          {
            side: "SELL" as const,
            symbol: "CRYPTO",
            stockSymbol: "NVDA",
            usd: "$18",
          },
          {
            side: "BUY" as const,
            symbol: "BLUECHIP",
            stockSymbol: "ANT",
            usd: "$95",
          },
        ];

  return (
    <div className="relative flex h-full flex-col justify-end gap-1.5 overflow-hidden bg-black p-3">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(0,82,255,0.3),transparent_50%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />
      <div className="dot-grid absolute inset-0 opacity-20" />

      {rows.map((r, i) => (
        <motion.div
          key={`${r.symbol}-${i}`}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1 - i * 0.18, x: 0 }}
          transition={{ delay: 0.08 * i, duration: 0.45 }}
          className="relative flex items-center gap-2 rounded-xl border border-white/12 bg-black/65 px-2.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md"
        >
          <PairAvatar
            symbol={r.symbol}
            stockSymbol={r.stockSymbol}
            imageUrl={"imageUrl" in r ? r.imageUrl : undefined}
            size="sm"
          />
          <span
            className={cn(
              "rounded px-1.5 py-0.5 text-[9px] font-bold",
              r.side === "BUY"
                ? "bg-[rgba(0,82,255,0.28)] text-[var(--base-cerulean)]"
                : "bg-[rgba(255,92,122,0.22)] text-[var(--ask)]",
            )}
          >
            {r.side}
          </span>
          <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-white">
            {r.symbol}
            <span className="text-[var(--steel)]">/{r.stockSymbol}</span>
          </span>
          <span className="mono text-[11px] text-[var(--fog)]">{r.usd}</span>
        </motion.div>
      ))}
    </div>
  );
}

/** Session / after-hours with candle strip. */
export function VisualAfterHours() {
  const bars = [
    34, 48, 40, 58, 52, 66, 44, 72, 60, 46, 54, 38, 50, 62, 48, 70,
  ];

  return (
    <div className="relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden bg-[#07070c] p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_-10%,rgba(255,186,73,0.28),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,rgba(0,82,255,0.22),transparent_50%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
      <div className="dot-grid absolute inset-0 opacity-[0.18]" />

      <div className="relative flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,186,73,0.45)] bg-[rgba(255,186,73,0.14)] px-2.5 py-1 shadow-[0_0_20px_rgba(255,186,73,0.15)]">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--amber)]" />
          <span className="text-[10px] font-semibold text-[var(--amber)]">
            After hours
          </span>
        </div>
        <div className="text-right">
          <div className="mono text-[10px] text-white">NY 20:14</div>
          <div className="mono text-[8px] text-[var(--steel)]">Cash closed</div>
        </div>
      </div>

      <div className="relative mt-3 flex h-[72px] items-end justify-between gap-[3px] px-0.5">
        {bars.map((h, i) => {
          const after = i > 10;
          return (
            <motion.div
              key={i}
              className="relative flex-1 origin-bottom rounded-[3px]"
              style={{
                height: `${h}%`,
                background: after
                  ? "linear-gradient(180deg, rgba(255,186,73,0.95), rgba(255,186,73,0.15))"
                  : "linear-gradient(180deg, rgba(60,138,255,0.95), rgba(0,82,255,0.2))",
                boxShadow: after
                  ? "0 0 10px rgba(255,186,73,0.25)"
                  : "0 0 8px rgba(0,82,255,0.2)",
              }}
              initial={{ scaleY: 0.35, opacity: 0.4 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ delay: i * 0.03, duration: 0.45 }}
            />
          );
        })}
      </div>

      <div className="relative mt-3 rounded-2xl border border-white/12 bg-black/65 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="mono text-[9px] uppercase tracking-[0.12em] text-[var(--steel)]">
              Cash equity ref
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              May be stale
            </div>
            <div className="mt-1 max-w-[200px] text-[10px] leading-snug text-[var(--fog)]">
              Overnight gaps can move the basis fast.
            </div>
          </div>
          <span className="rounded-lg border border-[var(--amber)]/30 bg-[var(--amber)]/10 px-2 py-1 mono text-[9px] font-semibold text-[var(--amber)]">
            ± gap
          </span>
        </div>
      </div>
    </div>
  );
}

/** Quote-asset filter mosaic - Build card 01 (not hero/lines). */
export function VisualQuoteFilter() {
  const chips = [
    { t: "NVDA", pairs: 42, hot: true },
    { t: "AAPL", pairs: 18, hot: false },
    { t: "TSLA", pairs: 27, hot: false },
    { t: "META", pairs: 11, hot: true },
    { t: "COIN", pairs: 9, hot: false },
    { t: "MSFT", pairs: 14, hot: false },
  ];
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#07070c] p-2.5">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_-10%,rgba(0,82,255,0.45),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_90%_110%,rgba(60,138,255,0.18),transparent_45%)]" />
      <div className="dot-grid absolute inset-0 opacity-[0.18]" />

      <div className="relative flex items-center justify-between px-0.5 pb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[var(--base-blue-ui)] text-[9px] font-bold text-white shadow-[0_0_16px_rgba(0,82,255,0.55)]">
            B
          </span>
          <div>
            <div className="text-[11px] font-semibold leading-none text-white">
              Discover
            </div>
            <div className="mono mt-0.5 text-[8px] uppercase tracking-[0.14em] text-[var(--steel)]">
              Quote · RWA
            </div>
          </div>
        </div>
        <span className="rounded-full border border-white/12 bg-white/[0.06] px-2 py-0.5 mono text-[8px] text-[var(--fog)]">
          live
        </span>
      </div>

      <div className="relative grid flex-1 grid-cols-3 gap-1.5 content-start">
        {chips.map((c, i) => (
          <motion.div
            key={c.t}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.045, duration: 0.35 }}
            className={cn(
              "relative overflow-hidden rounded-xl border px-1.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)]",
              c.hot
                ? "border-[var(--base-blue-ui)]/55 bg-gradient-to-br from-[var(--base-blue-ui)]/25 to-white/[0.04]"
                : "border-white/10 bg-white/[0.045]",
            )}
          >
            {c.hot && (
              <div className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-[var(--base-blue-ui)]/30 blur-md" />
            )}
            <div className="relative flex items-center gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={stockLogoUrl(c.t)}
                alt=""
                width={16}
                height={16}
                className="h-4 w-4 rounded-full ring-1 ring-white/15"
              />
              <span className="mono text-[10px] font-bold text-white">{c.t}</span>
            </div>
            <div className="relative mt-1 mono text-[8px] text-[var(--steel)]">
              {c.pairs} pairs
            </div>
          </motion.div>
        ))}
      </div>

      <div className="relative mt-2 flex items-center gap-2 rounded-xl border border-white/12 bg-black/55 px-2.5 py-1.5 backdrop-blur-md">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[var(--base-blue-ui)] to-[var(--base-cerulean)]"
            initial={{ width: "0%" }}
            animate={{ width: "68%" }}
            transition={{ delay: 0.35, duration: 0.8, ease: "easeOut" }}
          />
        </div>
        <span className="mono shrink-0 text-[10px] font-semibold text-[var(--base-cerulean)]">
          128
        </span>
      </div>
    </div>
  );
}

/** Wallet swap pipeline - Build card 02 (not live flow rows). */
export function VisualWalletSettle() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#07070c] p-2.5">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,rgba(61,255,154,0.2),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_100%,rgba(0,82,255,0.22),transparent_50%)]" />
      <div className="dot-grid absolute inset-0 opacity-[0.16]" />

      <div className="relative mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#1a1a22] text-[8px] font-bold text-white">
              EN
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={stockLogoUrl("NVDA")}
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 rounded-full border border-black ring-1 ring-white/20"
            />
          </div>
          <div>
            <div className="text-[11px] font-semibold leading-none text-white">
              ENERGY → NVDA
            </div>
            <div className="mono mt-0.5 text-[8px] text-[var(--steel)]">
              Buy · $420.00
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--bid)]/35 bg-[var(--bid)]/12 px-2 py-0.5 text-[8px] font-semibold text-[var(--bid)]">
          <span className="base-square !h-2 !w-2" />
          Base
        </span>
      </div>

      <div className="relative flex flex-1 flex-col justify-center gap-1.5">
        {[
          {
            label: "Approve quote",
            sub: "NVDA allowance",
            state: "done" as const,
          },
          {
            label: "Sign swap",
            sub: "Wallet confirm",
            state: "live" as const,
          },
          {
            label: "Settle on Base",
            sub: "Uniswap v4",
            state: "next" as const,
          },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.07 * i }}
            className={cn(
              "relative flex items-center gap-2.5 overflow-hidden rounded-xl border px-2.5 py-2",
              s.state === "live" &&
                "border-[var(--base-blue-ui)]/60 bg-gradient-to-r from-[var(--base-blue-ui)]/20 to-transparent shadow-[0_0_24px_rgba(0,82,255,0.25)]",
              s.state === "done" && "border-white/10 bg-white/[0.04]",
              s.state === "next" && "border-dashed border-white/12 bg-transparent",
            )}
          >
            {s.state === "live" && (
              <motion.div
                className="absolute inset-y-0 left-0 w-0.5 bg-[var(--base-cerulean)]"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              />
            )}
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold",
                s.state === "done" && "bg-[var(--bid)] text-black",
                s.state === "live" && "bg-[var(--base-blue-ui)] text-white",
                s.state === "next" && "bg-white/10 text-[var(--steel)]",
              )}
            >
              {s.state === "done" ? "✓" : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium leading-none text-white">
                {s.label}
              </div>
              <div className="mono mt-0.5 text-[8px] text-[var(--steel)]">
                {s.sub}
              </div>
            </div>
            {s.state === "live" && (
              <span className="live-dot h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--base-cerulean)]" />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/** Profile book / day PnL - Build card 03 (not discover list). */
export function VisualProfileBook() {
  const spark = [18, 26, 22, 34, 30, 42, 36, 48, 40, 58, 52, 64, 56, 70];
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#07070c] p-2.5">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(61,255,154,0.18),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(0,82,255,0.28),transparent_45%)]" />
      <div className="dot-grid absolute inset-0 opacity-[0.16]" />

      <div className="relative flex items-start justify-between gap-2">
        <div>
          <div className="mono text-[8px] uppercase tracking-[0.16em] text-[var(--steel)]">
            Profile · Book
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="mono text-lg font-bold leading-none tracking-tight text-[var(--bid)]">
              +$186.40
            </span>
            <span className="rounded-md bg-[var(--bid)]/15 px-1.5 py-0.5 mono text-[8px] font-semibold text-[var(--bid)]">
              +2.8%
            </span>
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/40 px-2 py-1 text-right backdrop-blur-sm">
          <div className="mono text-[8px] text-[var(--steel)]">Open</div>
          <div className="mono text-[10px] font-semibold text-white">3 lots</div>
        </div>
      </div>

      <div className="relative mt-2 h-[44px]">
        <svg viewBox="0 0 140 44" className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="bookFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(61,255,154,0.35)" />
              <stop offset="100%" stopColor="rgba(61,255,154,0)" />
            </linearGradient>
            <linearGradient id="bookStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3c8aff" />
              <stop offset="100%" stopColor="#3dff9a" />
            </linearGradient>
          </defs>
          <motion.path
            d={`M0,${44 - spark[0]!} ${spark
              .map((v, i) => `L${(i / (spark.length - 1)) * 140},${44 - v}`)
              .join(" ")} L140,44 L0,44 Z`}
            fill="url(#bookFill)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
          <motion.path
            d={`M0,${44 - spark[0]!} ${spark
              .map((v, i) => `L${(i / (spark.length - 1)) * 140},${44 - v}`)
              .join(" ")}`}
            fill="none"
            stroke="url(#bookStroke)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        </svg>
      </div>

      <div className="relative mt-auto space-y-1 pt-1.5">
        {[
          {
            symbol: "ENERGY",
            stock: "NVDA",
            qty: "1.2k",
            pnl: "+4.4%",
            up: true,
          },
          {
            symbol: "CRYPTO",
            stock: "NVDA",
            qty: "840",
            pnl: "-1.1%",
            up: false,
          },
        ].map((r, i) => (
          <motion.div
            key={r.symbol}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06 }}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-gradient-to-r from-white/[0.06] to-transparent px-2 py-1.5"
          >
            <PairAvatar
              symbol={r.symbol}
              stockSymbol={r.stock}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[10px] font-semibold text-white">
                {r.symbol}
                <span className="text-[var(--steel)]">/{r.stock}</span>
              </div>
              <div className="mono text-[8px] text-[var(--steel)]">{r.qty} sh</div>
            </div>
            <span
              className={cn(
                "mono text-[10px] font-bold",
                r.up ? "text-[var(--bid)]" : "text-[var(--ask)]",
              )}
            >
              {r.pnl}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/** Discover terminal preview with real pair avatars. */
export function VisualTerminalPreview({
  pairs,
}: {
  pairs: {
    symbol: string;
    stockSymbol: string;
    mcapUsd: number;
    basisBps: number;
    imageUrl?: string;
  }[];
}) {
  const rows =
    pairs.length > 0
      ? pairs.slice(0, 4)
      : [
          {
            symbol: "ENERGY",
            stockSymbol: "NVDA",
            mcapUsd: 115000,
            basisBps: 440,
          },
          {
            symbol: "CRYPTO",
            stockSymbol: "NVDA",
            mcapUsd: 6700,
            basisBps: -480,
          },
          {
            symbol: "BLUECHIP",
            stockSymbol: "ANT",
            mcapUsd: 1260000,
            basisBps: 210,
          },
          {
            symbol: "PAM",
            stockSymbol: "NVDA",
            mcapUsd: 42000,
            basisBps: -120,
          },
        ];

  return (
    <div className="relative h-full min-h-[240px] overflow-hidden rounded-2xl border border-[var(--line)] bg-black shadow-[0_20px_60px_rgba(0,82,255,0.12)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,82,255,0.22),transparent_55%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/85 to-black" />
      <div className="dot-grid absolute inset-0 opacity-15" />

      <div className="relative border-b border-[var(--line)] px-3 py-2.5">
        <div className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/basis.svg"
            alt=""
            width={12}
            height={12}
            className="h-3 w-3 rounded-[3px]"
          />
          <span className="text-xs font-semibold">Discover</span>
          <span className="ml-auto mono text-[10px] text-[var(--steel)]">
            stock pairs
          </span>
        </div>
      </div>
      <div className="relative divide-y divide-[var(--line)]">
        {rows.map((r, i) => {
          const rich = r.basisBps > 25;
          const cheap = r.basisBps < -25;
          return (
            <motion.div
              key={r.symbol + r.stockSymbol}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="flex items-center gap-3 px-3 py-2.5"
            >
              <PairAvatar
                symbol={r.symbol}
                stockSymbol={r.stockSymbol}
                imageUrl={r.imageUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">
                  {r.symbol}
                  <span className="text-[var(--steel)]"> /{r.stockSymbol}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="mono text-xs text-white">
                  {formatUsd(r.mcapUsd)}
                </div>
                <div
                  className={cn(
                    "mono text-[10px]",
                    rich && "text-[var(--ask)]",
                    cheap && "text-[var(--bid)]",
                    !rich && !cheap && "text-[var(--base-cerulean)]",
                  )}
                >
                  {r.basisBps >= 0 ? "+" : ""}
                  {(r.basisBps / 100).toFixed(1)}%
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { stockLogoUrl } from "@/lib/logos";
import { cn, formatUsd } from "@/lib/utils";
import { PairAvatar } from "./pair-avatar";

/** Arc gauge + stock chip — richer than a flat bar. */
export function VisualBasisMeter() {
  return (
    <div className="relative flex h-full items-end justify-center overflow-hidden p-3">
      <Image
        src="/brand/stocks-maxxing.jpg"
        alt=""
        fill
        className="object-cover opacity-35"
        unoptimized
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/30" />
      <div className="dot-grid absolute inset-0 opacity-20" />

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
    <div className="relative flex h-full flex-col justify-end gap-1.5 overflow-hidden p-3">
      <Image
        src="/brand/trading-cards.png"
        alt=""
        fill
        className="object-cover object-top opacity-40"
        unoptimized
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />
      <div className="absolute inset-0 bg-gradient-to-br from-[rgba(0,82,255,0.22)] to-transparent" />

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
  const bars = [28, 42, 36, 55, 48, 62, 40, 70, 58, 44, 52, 38];

  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden p-3">
      <Image
        src="/brand/base-hero.png"
        alt=""
        fill
        className="object-cover opacity-30"
        unoptimized
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-[rgba(0,0,0,0.45)]" />

      <div className="relative flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,186,73,0.4)] bg-[rgba(255,186,73,0.12)] px-2.5 py-1">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--amber)]" />
          <span className="text-[10px] font-semibold text-[var(--amber)]">
            After hours
          </span>
        </div>
        <span className="mono text-[10px] text-[var(--steel)]">NY 20:14</span>
      </div>

      <div className="relative mt-2 flex h-[52px] items-end justify-between gap-1 px-1">
        {bars.map((h, i) => (
          <motion.div
            key={i}
            className="flex-1 rounded-sm"
            style={{
              height: `${h}%`,
              background:
                i > 7
                  ? "linear-gradient(180deg, rgba(255,186,73,0.85), rgba(255,186,73,0.2))"
                  : "linear-gradient(180deg, rgba(60,138,255,0.85), rgba(0,82,255,0.25))",
            }}
            initial={{ scaleY: 0.4, opacity: 0.5 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: i * 0.04, duration: 0.5 }}
          />
        ))}
      </div>

      <div className="relative rounded-xl border border-white/12 bg-black/70 px-3 py-2 backdrop-blur-md">
        <div className="text-[10px] text-[var(--steel)]">Cash equity ref</div>
        <div className="mt-0.5 text-sm font-semibold text-white">May be stale</div>
        <div className="mt-0.5 text-[10px] leading-snug text-[var(--fog)]">
          Overnight gaps can move the basis fast.
        </div>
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
      <Image
        src="/brand/vaults-stack.png"
        alt=""
        fill
        className="object-cover opacity-20"
        unoptimized
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/85 to-black" />
      <div className="dot-grid absolute inset-0 opacity-15" />

      <div className="relative border-b border-[var(--line)] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="base-square !h-2.5 !w-2.5" />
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

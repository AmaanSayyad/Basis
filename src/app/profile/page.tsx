"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CandlestickChart,
  Copy,
  ExternalLink,
  RefreshCw,
  Share2,
  Sparkles,
  Trophy,
  Wallet,
} from "lucide-react";
import { useAppKit, useAppKitAccount } from "@reown/appkit/react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PairAvatar } from "@/components/pair-avatar";
import {
  PortfolioChart,
  formatChartHoverTime,
  formatChartValue,
  type ChartHover,
  type ChartRange,
} from "@/components/portfolio-chart";
import { useTradeHistory } from "@/hooks/useTradeHistory";
import { useChainMode } from "@/hooks/useChainMode";
import {
  explorerAddressUrl,
  explorerTxUrl,
} from "@/lib/chain-mode";
import { gmgnAddressUrl } from "@/lib/tradingview";
import { cn, formatAge, formatAmount, formatUsd, shortAddr } from "@/lib/utils";

const RANGES: ChartRange[] = ["24h", "7d", "30d", "all"];

type Tab = "positions" | "history" | "activity";

export default function ProfilePage() {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { chainMode, isSolana } = useChainMode();
  const {
    trades,
    positions,
    series,
    stats,
    syncFromChain,
    syncing,
    syncError,
    chain,
  } = useTradeHistory(address, chainMode);
  const [range, setRange] = useState<ChartRange>("all");
  const [chartMode, setChartMode] = useState<"pnl" | "value">("pnl");
  const [tab, setTab] = useState<Tab>("positions");
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState<ChartHover>(null);

  const openPositions = useMemo(
    () => positions.filter((p) => p.amount > 1e-8),
    [positions],
  );
  const closedPositions = useMemo(
    () => positions.filter((p) => p.amount <= 1e-8 && p.trades > 0),
    [positions],
  );

  const joined = trades.at(-1)?.createdAt;
  const pnlPositive = stats.totalPnl >= 0;
  const isEmpty = trades.length === 0;

  async function copyAddr() {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_rgba(0,82,255,0.22),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--base-blue-ui)]/40 to-transparent" />

      <div className="relative z-[1]">
        <SiteHeader solid />

        <main
          data-guide="book"
          className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8"
        >
          {!isConnected ? (
            <ConnectPrompt onConnect={() => open({ view: "Connect" })} />
          ) : (
            <div className="space-y-5">
              <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--gray-5)]"
              >
                <div className="relative px-5 pb-5 pt-6 sm:px-7 sm:pb-6 sm:pt-7">
                  <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-br from-[var(--base-blue-ui)]/25 via-[var(--base-blue-ui)]/5 to-transparent" />
                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-black shadow-[0_0_0_4px_rgba(0,0,0,0.65)] sm:h-20 sm:w-20">
                        <WalletIdenticon seed={address!} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="truncate text-2xl font-bold tracking-tight sm:text-[28px]">
                            {shortAddr(address!)}
                          </h1>
                          <span className="rounded-full border border-[var(--base-blue-ui)]/35 bg-[var(--signal-dim)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--base-blue-ui)]">
                            {isSolana ? "Solana" : "Base"}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--steel)]">
                          <button
                            type="button"
                            onClick={copyAddr}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-black/40 px-2.5 py-1 mono transition hover:border-white/25 hover:text-white"
                          >
                            {copied ? "Copied" : shortAddr(address!)}
                            <Copy size={11} />
                          </button>
                          {joined ? (
                            <span>Trading since {formatAge(joined)} ago</span>
                          ) : (
                            <span>
                              {syncing
                                ? "Pulling on-chain fills…"
                                : "No fills synced yet"}
                            </span>
                          )}
                          {syncError && (
                            <span className="text-[var(--ask)]">{syncError}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={syncing}
                        onClick={() => void syncFromChain()}
                        className="btn-ghost inline-flex items-center gap-1.5 !py-2 text-xs disabled:opacity-50"
                      >
                        <RefreshCw
                          size={12}
                          className={syncing ? "animate-spin" : undefined}
                        />
                        {syncing ? "Syncing…" : "Sync trades"}
                      </button>
                      {isEmpty && (
                        <Link href="/discover" className="btn-signal text-xs !py-2">
                          Start trading
                          <ArrowUpRight size={13} />
                        </Link>
                      )}
                      <a
                        href={explorerAddressUrl(address!, chain)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-ghost inline-flex items-center gap-1.5 !py-2 text-xs"
                      >
                        {isSolana ? "Solscan" : "Basescan"}{" "}
                        <ExternalLink size={12} />
                      </a>
                      <a
                        href={gmgnAddressUrl(address!, chain)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-ghost inline-flex items-center gap-1.5 !py-2 text-xs"
                      >
                        GMGN <ExternalLink size={12} />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(
                            typeof window !== "undefined"
                              ? window.location.href
                              : "",
                          );
                        }}
                        className="btn-ghost inline-flex items-center gap-1.5 !py-2 text-xs"
                      >
                        <Share2 size={12} /> Share
                      </button>
                    </div>
                  </div>

                  <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                    {(
                      [
                        {
                          label: "Portfolio",
                          value: formatUsd(stats.valueUsd),
                        },
                        {
                          label: "Total PnL",
                          value: `${pnlPositive ? "+" : ""}${formatUsd(stats.totalPnl)}`,
                          tone: isEmpty
                            ? undefined
                            : pnlPositive
                              ? "bid"
                              : "ask",
                        },
                        {
                          label: "Realized",
                          value: `${stats.realized >= 0 ? "+" : ""}${formatUsd(stats.realized)}`,
                          tone: isEmpty
                            ? undefined
                            : stats.realized >= 0
                              ? "bid"
                              : "ask",
                        },
                        {
                          label: "Unrealized",
                          value: `${stats.unrealized >= 0 ? "+" : ""}${formatUsd(stats.unrealized)}`,
                          tone: isEmpty
                            ? undefined
                            : stats.unrealized >= 0
                              ? "bid"
                              : "ask",
                        },
                        {
                          label: "Win rate",
                          value:
                            stats.winRate == null
                              ? "-"
                              : `${stats.winRate.toFixed(0)}%`,
                        },
                        {
                          label: "Volume",
                          value: formatUsd(stats.volume),
                        },
                      ] as const
                    ).map((s, i) => (
                      <Stat
                        key={s.label}
                        label={s.label}
                        value={s.value}
                        tone={"tone" in s ? s.tone : undefined}
                        delay={i * 0.04}
                      />
                    ))}
                  </div>
                </div>
              </motion.section>

              {isEmpty ? (
                <EmptyPortfolio />
              ) : (
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
                  <div className="space-y-4">
                    <section className="rounded-[28px] border border-[var(--line)] bg-[var(--gray-5)] p-4 sm:p-5">
                      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.16em] text-[var(--steel)]">
                            {hover
                              ? formatChartHoverTime(hover.time)
                              : chartMode === "pnl"
                                ? "Profit & loss"
                                : "Portfolio value"}
                          </div>
                          <motion.div
                            key={
                              hover
                                ? `h-${hover.time}`
                                : `m-${chartMode}-${stats.totalPnl}`
                            }
                            initial={{ opacity: 0.55, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                              "mt-1 mono text-[28px] font-semibold leading-none sm:text-[32px]",
                              (hover ? hover.value : chartMode === "pnl" ? stats.totalPnl : stats.valueUsd) >=
                                0
                                ? chartMode === "value"
                                  ? "text-white"
                                  : "text-[var(--bid)]"
                                : "text-[var(--ask)]",
                            )}
                          >
                            {hover
                              ? formatChartValue(hover.value, chartMode)
                              : chartMode === "pnl"
                                ? `${pnlPositive ? "+" : ""}${formatUsd(stats.totalPnl)}`
                                : formatUsd(stats.valueUsd)}
                          </motion.div>
                          <div className="mt-1.5 text-[11px] text-[var(--steel)]">
                            {hover
                              ? "Crosshair · release to see live total"
                              : `${stats.tradeCount} trades · ${stats.buys} buys · ${stats.sells} sells · ${stats.openCount} open`}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Segmented
                            value={chartMode}
                            options={[
                              { id: "pnl", label: "PnL" },
                              { id: "value", label: "Value" },
                            ]}
                            onChange={(v) => {
                              setHover(null);
                              setChartMode(v);
                            }}
                          />
                          <Segmented
                            value={range}
                            options={RANGES.map((r) => ({
                              id: r,
                              label: r.toUpperCase(),
                            }))}
                            onChange={(v) => {
                              setHover(null);
                              setRange(v);
                            }}
                            accent
                          />
                        </div>
                      </div>
                      <PortfolioChart
                        points={series}
                        mode={chartMode}
                        range={range}
                        height={320}
                        onHover={setHover}
                      />
                    </section>

                    <section className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--gray-5)]">
                      <div className="flex flex-wrap items-center gap-1 border-b border-[var(--line)] px-2 pt-1.5 sm:px-3">
                        {(
                          [
                            ["positions", `Open (${openPositions.length})`],
                            ["history", `Closed (${closedPositions.length})`],
                            ["activity", `Activity (${trades.length})`],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setTab(id)}
                            className={cn(
                              "border-b-2 px-3 py-3 text-sm transition",
                              tab === id
                                ? "border-[var(--base-blue-ui)] text-white"
                                : "border-transparent text-[var(--steel)] hover:text-white",
                            )}
                          >
                            {label}
                          </button>
                        ))}
                        <Link
                          href="/discover"
                          className="ml-auto mb-2 mr-1 hidden items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--fog)] transition hover:border-[var(--base-blue-ui)]/40 hover:text-white sm:inline-flex"
                        >
                          Discover <ArrowUpRight size={12} />
                        </Link>
                      </div>

                      {tab === "positions" && (
                        <PositionsTable
                          rows={openPositions}
                          emptyTitle="No open positions"
                          emptyBody="Buys on Basis land here with live mark vs cost."
                        />
                      )}
                      {tab === "history" && (
                        <PositionsTable
                          rows={closedPositions}
                          emptyTitle="No closed books yet"
                          emptyBody="Fully sold positions show realized PnL here."
                          closed
                        />
                      )}
                      {tab === "activity" && <ActivityTable trades={trades} />}
                    </section>
                  </div>

                  <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 }}
                      className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--gray-5)]"
                    >
                      <div className="border-b border-[var(--line)] bg-gradient-to-br from-[var(--signal-dim)]/80 to-transparent px-5 py-4">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Trophy
                            size={14}
                            className="text-[var(--base-blue-ui)]"
                          />
                          Performance
                        </div>
                      </div>
                      <div className="flex flex-col items-center px-5 pt-5 pb-4">
                        <WinRing value={stats.winRate} />
                        <p className="mt-3 text-center text-[11px] text-[var(--steel)]">
                          Win rate on closed books
                        </p>
                      </div>
                      <div className="space-y-3 border-t border-[var(--line)] px-5 py-4 text-sm">
                        <Row
                          label="Avg trade"
                          value={
                            stats.tradeCount
                              ? formatUsd(stats.volume / stats.tradeCount)
                              : "-"
                          }
                        />
                        <Row
                          label="Buys / sells"
                          value={`${stats.buys} / ${stats.sells}`}
                        />
                        <Row
                          label="Open cost"
                          value={formatUsd(stats.costUsd)}
                        />
                        <Row
                          label="Mark value"
                          value={formatUsd(stats.valueUsd)}
                        />
                        <p className="pt-1 text-[11px] leading-relaxed text-[var(--steel)]">
                          Activity syncs in this browser when you swap on Basis.
                        </p>
                      </div>
                    </motion.div>

                    <QuickLinks address={address!} chain={chain} />
                  </aside>
                </div>
              )}
            </div>
          )}
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}

function EmptyPortfolio() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--gray-5)]"
    >
      <div className="grid gap-0 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="relative flex min-h-[280px] flex-col justify-center p-6 sm:p-8">
          <div className="dot-grid absolute inset-0 opacity-15" />
          <div className="relative">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--signal-dim)] text-[var(--base-blue-ui)]">
              <CandlestickChart size={22} />
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Your equity curve starts with a trade.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--fog)]">
              Fills sync from Basescan on Base, or the local journal on Solana.
              Trade on Discover or hit Sync trades after a buy/sell elsewhere.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/discover" className="btn-signal text-sm">
                Open discover
                <ArrowUpRight size={15} />
              </Link>
              <Link href="/discover?tab=feed" className="btn-ghost text-sm">
                Live flow
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-[var(--line)] bg-black/35 p-6 sm:p-7 lg:border-t-0 lg:border-l">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Sparkles size={14} className="text-[var(--base-blue-ui)]" />
            What you&apos;ll unlock
          </div>
          <ul className="space-y-4 text-sm text-[var(--fog)]">
            {[
              "Portfolio mark vs cost on every open position",
              "Realized / unrealized PnL with a live equity curve",
              "Swap activity with Basescan or Solscan receipts",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--base-blue-ui)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <QuickLinks compact />
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function QuickLinks({
  address,
  compact,
  chain = "base",
}: {
  address?: string;
  compact?: boolean;
  chain?: "base" | "solana";
}) {
  const links = [
    { href: "/discover", label: "Discover launches", external: false },
    {
      href:
        chain === "solana"
          ? "https://dexscreener.com/solana"
          : "https://dexscreener.com/base",
      label: "DexScreener",
      external: true,
    },
    ...(address
      ? [
          {
            href: gmgnAddressUrl(address, chain),
            label: "Wallet on GMGN",
            external: true,
          },
          {
            href: explorerAddressUrl(address, chain),
            label: chain === "solana" ? "Solscan" : "Basescan",
            external: true,
          },
        ]
      : []),
  ];

  if (compact) {
    return (
      <div className="flex flex-col gap-2">
        {links.map((l) =>
          l.external ? (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-black/40 px-3.5 py-2.5 text-sm text-[var(--fog)] transition hover:border-white/20 hover:text-white"
            >
              {l.label}
              <ArrowUpRight size={13} />
            </a>
          ) : (
            <Link
              key={l.label}
              href={l.href}
              className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-black/40 px-3.5 py-2.5 text-sm text-[var(--fog)] transition hover:border-white/20 hover:text-white"
            >
              {l.label}
              <ArrowUpRight size={13} />
            </Link>
          ),
        )}
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border border-[var(--line)] bg-[var(--gray-5)] p-5">
      <div className="mb-3 text-sm font-semibold">Quick links</div>
      <div className="flex flex-col gap-2">
        {links.map((l) =>
          l.external ? (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-2xl border border-[var(--line)] px-3.5 py-2.5 text-sm text-[var(--fog)] transition hover:border-white/20 hover:bg-black/30 hover:text-white"
            >
              {l.label}
              <ArrowUpRight size={13} />
            </a>
          ) : (
            <Link
              key={l.label}
              href={l.href}
              className="flex items-center justify-between rounded-2xl border border-[var(--line)] px-3.5 py-2.5 text-sm text-[var(--fog)] transition hover:border-white/20 hover:bg-black/30 hover:text-white"
            >
              {l.label}
              <ArrowUpRight size={13} />
            </Link>
          ),
        )}
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  accent,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  accent?: boolean;
}) {
  return (
    <div className="relative flex rounded-full border border-[var(--line)] bg-black/30 p-0.5">
      {options.map((o) => {
        const active = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={cn(
              "relative z-[1] rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide transition",
              active ? "text-white" : "text-[var(--steel)] hover:text-white",
            )}
          >
            {active && (
              <motion.span
                layoutId={accent ? "seg-accent" : "seg-mode"}
                className={cn(
                  "absolute inset-0 -z-[1] rounded-full",
                  accent ? "bg-[var(--base-blue-ui)]" : "bg-white/12",
                )}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function ConnectPrompt({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-[28px] border border-[var(--line)] bg-[var(--gray-5)] px-6 py-14 text-center sm:px-10">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--signal-dim)]">
        <Wallet size={22} className="text-[var(--base-blue-ui)]" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">Your Basis book</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--fog)]">
        Connect a wallet to track buys, sells, open stock-pair positions, and
        portfolio PnL from swaps you place on Basis.
      </p>
      <button type="button" onClick={onConnect} className="btn-signal mt-7">
        Connect wallet
      </button>
      <Link
        href="/discover"
        className="mt-4 text-sm text-[var(--steel)] transition hover:text-white"
      >
        Or browse discover first →
      </Link>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
  delay = 0,
}: {
  label: string;
  value: string;
  tone?: "bid" | "ask";
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      className="rounded-2xl border border-[var(--line)] bg-black/45 px-3 py-3.5 transition hover:border-white/15 hover:bg-black/60"
    >
      <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--steel)]">
        {label}
      </div>
      <div
        className={cn(
          "mt-1.5 mono text-sm font-semibold tracking-tight sm:text-[15px]",
          tone === "bid" && "text-[var(--bid)]",
          tone === "ask" && "text-[var(--ask)]",
        )}
      >
        {value}
      </div>
    </motion.div>
  );
}

function WinRing({ value }: { value: number | null }) {
  const pct = value == null ? 0 : Math.max(0, Math.min(100, value));
  const r = 36;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div className="relative h-[100px] w-[100px]">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="8"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--base-blue-ui)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: value == null ? c : offset }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="mono text-lg font-bold text-white">
          {value == null ? "-" : `${pct.toFixed(0)}%`}
        </span>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[var(--steel)]">{label}</span>
      <span className="mono text-white">{value}</span>
    </div>
  );
}

function EmptyBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <p className="text-sm font-medium text-white">{title}</p>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--steel)]">
        {body}
      </p>
      <Link href="/discover" className="btn-signal mt-5 text-xs !py-2">
        Discover pairs
        <ArrowUpRight size={13} />
      </Link>
    </div>
  );
}

function PositionsTable({
  rows,
  emptyTitle,
  emptyBody,
  closed,
}: {
  rows: ReturnType<typeof useTradeHistory>["positions"];
  emptyTitle: string;
  emptyBody: string;
  closed?: boolean;
}) {
  if (!rows.length) {
    return <EmptyBlock title={emptyTitle} body={emptyBody} />;
  }

  return (
    <>
      {/* Mobile cards */}
      <div className="space-y-2 p-3 sm:hidden">
        {rows.map((p) => {
          const pnl = closed ? p.realizedPnlUsd : p.unrealizedPnlUsd;
          const up = pnl >= 0;
          return (
            <Link
              key={p.tokenAddress}
              href={`/token/${p.tokenAddress}`}
              className="block rounded-2xl border border-[var(--line)] bg-black/40 p-3 transition hover:border-[var(--base-blue-ui)]/40"
            >
              <div className="flex items-center gap-2.5">
                <PairAvatar
                  symbol={p.symbol}
                  stockSymbol={p.stockSymbol}
                  imageUrl={p.imageUrl}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{p.symbol}</div>
                  <div className="truncate text-[11px] text-[var(--steel)]">
                    {p.name} · {p.stockSymbol}
                  </div>
                </div>
                <div
                  className={cn(
                    "mono text-sm font-medium",
                    up ? "text-[var(--bid)]" : "text-[var(--ask)]",
                  )}
                >
                  {up ? "+" : ""}
                  {formatUsd(pnl)}
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <div className="text-[var(--steel)]">
                    {closed ? "Sold" : "Remaining"}
                  </div>
                  <div className="mono text-[var(--fog)]">
                    {closed
                      ? formatUsd(p.soldUsd)
                      : `${formatAmount(p.amount)} · ${formatUsd(p.valueUsd)}`}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[var(--steel)]">Cost / Sold</div>
                  <div className="mono text-[var(--fog)]">
                    {formatUsd(p.costUsd)} / {formatUsd(p.soldUsd)}
                  </div>
                </div>
              </div>
              <div className="mt-2 mono text-[10px] text-[var(--steel)]">
                Last {formatAge(p.lastAt)}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-[10px] uppercase tracking-[0.14em] text-[var(--steel)]">
              <th className="px-4 py-3 font-medium">Token</th>
              <th className="px-3 py-3 font-medium">
                {closed ? "Sold" : "Remaining"}
              </th>
              <th className="px-3 py-3 font-medium">Cost / Sold</th>
              <th className="px-3 py-3 font-medium">PnL</th>
              <th className="px-4 py-3 text-right font-medium">Last</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const pnl = closed ? p.realizedPnlUsd : p.unrealizedPnlUsd;
              const up = pnl >= 0;
              return (
                <tr
                  key={p.tokenAddress}
                  className="border-b border-[var(--line)] hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/token/${p.tokenAddress}`}
                      className="flex items-center gap-2.5"
                    >
                      <PairAvatar
                        symbol={p.symbol}
                        stockSymbol={p.stockSymbol}
                        imageUrl={p.imageUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold">{p.symbol}</div>
                        <div className="truncate text-[11px] text-[var(--steel)]">
                          {p.name} · {p.stockSymbol}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-3 py-3 mono text-[var(--fog)]">
                    {closed
                      ? formatUsd(p.soldUsd)
                      : `${formatAmount(p.amount)} · ${formatUsd(p.valueUsd)}`}
                  </td>
                  <td className="px-3 py-3 mono text-[var(--fog)]">
                    {formatUsd(p.costUsd)} / {formatUsd(p.soldUsd)}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-3 mono font-medium",
                      up ? "text-[var(--bid)]" : "text-[var(--ask)]",
                    )}
                  >
                    {up ? "+" : ""}
                    {formatUsd(pnl)}
                  </td>
                  <td className="px-4 py-3 text-right mono text-[11px] text-[var(--steel)]">
                    {formatAge(p.lastAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ActivityTable({
  trades,
}: {
  trades: ReturnType<typeof useTradeHistory>["trades"];
}) {
  if (!trades.length) {
    return (
      <EmptyBlock
        title="No swaps yet"
        body="Buys and sells you place on Basis show up here with tx links."
      />
    );
  }

  return (
    <div className="divide-y divide-[var(--line)]">
      {trades.map((t) => (
        <div
          key={t.id}
          className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-white/[0.02]"
        >
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
              t.side === "buy"
                ? "bg-[rgba(61,255,154,0.12)] text-[var(--bid)]"
                : "bg-[rgba(255,92,122,0.12)] text-[var(--ask)]",
            )}
          >
            {t.side}
          </span>
          <Link
            href={`/token/${t.tokenAddress}`}
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <PairAvatar
              symbol={t.symbol}
              stockSymbol={t.stockSymbol}
              imageUrl={t.imageUrl}
              size="sm"
            />
            <div className="min-w-0">
              <div className="truncate font-medium">{t.symbol}</div>
              <div className="text-[10px] text-[var(--steel)]">
                {formatAge(t.createdAt)} · {t.stockSymbol}
              </div>
            </div>
          </Link>
          <div className="mono text-sm text-white">
            {formatUsd(t.usdNotional)}
          </div>
          <a
            href={explorerTxUrl(t.txHash, t.chain ?? "base")}
            target="_blank"
            rel="noreferrer"
            className="text-[var(--base-blue-ui)] hover:underline"
          >
            <ExternalLink size={13} />
          </a>
        </div>
      ))}
    </div>
  );
}

function WalletIdenticon({ seed }: { seed: string }) {
  const hue = parseInt(seed.slice(2, 8), 16) % 360;
  return (
    <div
      className="h-full w-full rounded-full"
      style={{
        background: `conic-gradient(from 210deg, hsl(${hue} 90% 55%), #0052ff, hsl(${(hue + 80) % 360} 70% 40%), #000)`,
      }}
    />
  );
}

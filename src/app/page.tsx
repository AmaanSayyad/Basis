"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CandlestickChart, Gauge, Radio } from "lucide-react";
import { EligibilityBanner } from "@/components/eligibility-banner";
import { SiteHeader } from "@/components/site-header";
import { usePairs } from "@/hooks/usePairs";
import { formatPct, formatUsd } from "@/lib/utils";

const PARTNERS = ["o1 Exchange", "Coinbase Stocks", "Base", "Uniswap v4", "B20"];

export default function HomePage() {
  const { data } = usePairs({ sort: "trending" });
  const preview = (data?.pairs ?? []).slice(0, 3);

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <EligibilityBanner />
      <SiteHeader marketOpen={data?.marketOpen} />

      {/* Hero — Stocks Maxxing style */}
      <section className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col items-center justify-center px-6 pb-16 pt-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-wrap items-center justify-center gap-3"
        >
          <span className="doto text-2xl tracking-[0.2em] text-[var(--base-cerulean)] sm:text-3xl">
            STOCKS
          </span>
          <span className="slant-badge text-lg sm:text-xl">
            <span>MAXXING</span>
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-[var(--base-cerulean)]"
        >
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--base-blue-ui)]" />
          Trade stock pairs 24/7 on Base
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="max-w-4xl text-[clamp(3.5rem,12vw,8rem)] leading-[0.9] font-extrabold tracking-[-0.05em] lowercase"
        >
          basis
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="mt-4 max-w-xl text-lg font-medium text-white/90 sm:text-xl"
        >
          where stock pairs get a trading desk.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mt-3 max-w-lg text-sm text-[var(--fog)] sm:text-base"
        >
          Scan o1 launches quoted in Coinbase tokenized stocks. See premium vs
          equity, after-hours risk, and flow — then trade in one click.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/discover" className="btn-signal px-6 py-3 text-sm">
            Start trading
            <ArrowUpRight size={16} />
          </Link>
          <a
            href="https://launch.o1.exchange/?market=rwa"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost px-6 py-3 text-sm"
          >
            Launch on o1
            <ArrowUpRight size={14} />
          </a>
        </motion.div>

        {/* Wave graphic */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.8 }}
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[42%] overflow-hidden opacity-90"
        >
          <img
            src="/brand/wave.svg"
            alt=""
            className="wave-drift h-full w-[110%] max-w-none object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </motion.div>
      </section>

      {/* Partner strip */}
      <section className="border-y border-[var(--line)] bg-[var(--gray-0)] py-5">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6">
          {PARTNERS.map((p) => (
            <span
              key={p}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45"
            >
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* Live pairs + Base blue panel */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="live-dot h-2 w-2 rounded-full bg-[var(--bid)]" />
              <span className="font-semibold">Live from o1</span>
            </div>
            <span className="mono text-[10px] text-[var(--base-cerulean)]">
              market=rwa · Base
            </span>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-3">
            {(preview.length
              ? preview
              : [
                  { symbol: "ENERGY", stockSymbol: "NVDA", mcapUsd: 115000, basisBps: 460 },
                  { symbol: "BLUECHIP", stockSymbol: "NVDA", mcapUsd: 1260000, basisBps: 4910 },
                  { symbol: "CRYPTO", stockSymbol: "NVDA", mcapUsd: 6700, basisBps: -480 },
                ]
            ).map((row) => (
              <Link
                key={row.symbol}
                href="/discover"
                className="rounded-2xl border border-[var(--line)] bg-black/50 p-4 transition hover:border-[var(--base-blue-ui)]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">{row.symbol}</span>
                  <span className="text-xs text-[var(--steel)]">/{row.stockSymbol}</span>
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <span className="mono text-sm">{formatUsd(row.mcapUsd)}</span>
                  <span
                    className={
                      row.basisBps >= 0 ? "text-[var(--ask)]" : "text-[var(--bid)]"
                    }
                  >
                    {formatPct(row.basisBps / 100)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-[var(--base-blue)] p-6 text-left shadow-[0_0_80px_rgba(0,82,255,0.35)]">
          <div className="dot-grid absolute inset-0 opacity-30" />
          <div className="relative z-[1]">
            <p className="mono text-[11px] uppercase tracking-[0.18em] text-white/70">
              Built on Base
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">
              Start building on Base.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Stock-paired memes on Uniswap v4 · quoted in Coinbase tokenized
              equities · traded through o1.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/discover" className="btn-white text-sm">
                <span className="base-square" />
                Open terminal
              </Link>
              <a
                href="/discover"
                target="_blank"
                rel="noreferrer"
                className="btn-ghost border-white/25 text-sm"
              >
                Discover
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <img
            src="/brand/wave.svg"
            alt=""
            className="pointer-events-none absolute -right-8 -bottom-10 h-40 w-[120%] opacity-40"
          />
        </div>
      </section>

      {/* Feature cards with brand art */}
      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-10 md:grid-cols-3">
        {[
          {
            icon: <Gauge className="text-[var(--base-cerulean)]" />,
            title: "Basis meter",
            body: "Know when a stock-paired coin is trading rich or cheap versus its quote stock.",
            img: "/brand/vaults-stack.png",
          },
          {
            icon: <Radio className="text-[var(--bid)]" />,
            title: "Live stock flow",
            body: "Discover only RWA / stock-paired markets from o1 — not the entire meme firehose.",
            img: "/brand/agents-hero.png",
          },
          {
            icon: <CandlestickChart className="text-[var(--amber)]" />,
            title: "After-hours aware",
            body: "US cash hours status and stale NAV warnings so overnight prints don’t fake you out.",
            img: "/brand/spiko-story.png",
          },
        ].map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="panel overflow-hidden rounded-3xl"
          >
            <div className="relative h-36 overflow-hidden border-b border-[var(--line)] bg-black">
              <Image
                src={card.img}
                alt=""
                fill
                className="object-cover object-top opacity-80"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--gray-0)] to-transparent" />
            </div>
            <div className="p-5">
              <div className="mb-3">{card.icon}</div>
              <h3 className="text-lg font-semibold">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fog)]">
                {card.body}
              </p>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Trading ecosystem strip */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="panel relative overflow-hidden rounded-3xl">
          <div className="dot-grid absolute inset-0 opacity-20" />
          <div className="relative z-[1] grid gap-6 p-6 md:grid-cols-2 md:items-center md:p-10">
            <div>
              <p className="mono text-[11px] uppercase tracking-[0.18em] text-[var(--base-cerulean)]">
                Coinbase tokenized stocks
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                Financial infrastructure for stock-pair traders.
              </h2>
              <p className="mt-3 text-sm text-[var(--fog)]">
                Basis sits on Base — wallet connected, o1 for execution, tokenized
                equities as quote assets.
              </p>
              <Link href="/discover" className="btn-signal mt-6 inline-flex text-sm">
                Enter discover
                <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--line)]">
              <Image
                src="/brand/trading-cards.png"
                alt="Base trading partners"
                fill
                className="object-cover object-center"
                unoptimized
              />
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--line)] bg-black px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2">
            <span className="base-square" />
            <span className="font-semibold lowercase">basis</span>
            <span className="text-xs text-[var(--steel)]">· Stocks Maxxing · o1</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--steel)]">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--base-blue-ui)]" />
            All systems operational on Base
          </div>
          <p className="text-xs text-[var(--steel)]">
            Not available to U.S. persons · Not financial advice
          </p>
        </div>
      </footer>
    </div>
  );
}

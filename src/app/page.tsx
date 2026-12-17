"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CandlestickChart, Gauge, Radio } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PartnerStrip } from "@/components/partner-strip";
import { BasisLogo } from "@/components/basis-logo";
import { PairAvatar } from "@/components/pair-avatar";
import {
  VisualAfterHours,
  VisualBasisMeter,
  VisualLiveFlow,
  VisualTerminalPreview,
} from "@/components/home-visuals";
import { StocksMaxxingWave } from "@/components/stocksmaxxing-wave";
import { BaseBrandSections } from "@/components/base-brand-sections";
import { usePairs } from "@/hooks/usePairs";
import { formatPct, formatUsd } from "@/lib/utils";

export default function HomePage() {
  const { data } = usePairs({ sort: "trending" });
  const preview = (data?.pairs ?? []).slice(0, 3);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-black">
      <SiteHeader marketOpen={data?.marketOpen} />

      <section className="relative flex min-h-[calc(100dvh-3.5rem-3.5rem)] w-full flex-col text-center sm:min-h-[calc(100dvh-3.5rem)]">
        {/*
          Desktop: full-bleed cover.
          Mobile: 16:9 lines sit as one band behind the copy (not height-stretched
          into orphaned top/bottom scraps).
        */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {/* Mobile: oversized 16:9 band so ribbons frame the copy as one piece */}
          <div className="absolute -top-2 left-1/2 aspect-video w-[185%] max-w-none -translate-x-1/2 sm:hidden">
            <StocksMaxxingWave
              theme="lines"
              playbackRate={0.8}
              className="!inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 from-0% via-transparent via-40% to-black to-95%" />
          </div>
          {/* Desktop / tablet full bleed */}
          <div className="absolute inset-0 hidden sm:block">
            <StocksMaxxingWave theme="lines" playbackRate={0.8} />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/90" />
          </div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pb-6 pt-6 sm:px-6 sm:pt-8">
          <motion.h1
            data-guide="hero"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-5xl text-[clamp(3.25rem,18vw,9.5rem)] leading-[0.86] font-extrabold tracking-[-0.06em] lowercase drop-shadow-[0_2px_24px_rgba(0,0,0,0.85)]"
          >
            basis
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-3"
          >
            <span className="doto text-sm uppercase tracking-[0.16em] text-[var(--base-blue-ui)] sm:text-xl sm:tracking-[0.2em]">
              where stock pairs get a
            </span>
            <span className="slant-badge text-xs sm:text-base">
              <span>trading desk</span>
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mt-4 max-w-2xl px-1 text-sm leading-relaxed text-[var(--fog)] sm:mt-5 sm:text-base"
          >
            Scan stock-paired launches on Base, or switch to Solana mainnet for
            Jupiter swaps on community tape. See premium vs equity, after-hours
            risk, and flow - then trade from your wallet.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="mt-6 flex w-full max-w-xs flex-col items-stretch justify-center gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:items-center"
          >
            <Link
              href="/discover"
              className="btn-signal justify-center px-8 py-3.5 text-base"
            >
              Start trading
              <ArrowUpRight size={18} />
            </Link>
            <Link
              href="/docs/litepaper.pdf"
              target="_blank"
              rel="noreferrer"
              className="btn-ghost justify-center px-8 py-3.5 text-base"
            >
              Litepaper
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>
        </div>

        {/* Logo strip stays in the first viewport; PH review sits above it, bottom-right */}
        <div className="relative z-10 mt-auto w-full">
          <motion.a
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            href="https://www.producthunt.com/products/basis-7/reviews/new?utm_source=badge-product_review&utm_medium=badge&utm_source=badge-basis-7"
            target="_blank"
            rel="noreferrer"
            className="absolute right-3 bottom-full z-20 mb-3 inline-flex sm:right-5 sm:mb-4"
            aria-label="Leave a review for Basis on Product Hunt"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://api.producthunt.com/widgets/embed-image/v1/product_review.svg?product_id=1421455&theme=light"
              alt="Basis - Stock-pair trading terminal on Base | Product Hunt"
              width={250}
              height={54}
              className="h-[54px] w-[250px] max-w-[min(250px,calc(100vw-1.5rem))] shadow-lg"
            />
          </motion.a>
          <PartnerStrip />
        </div>
      </section>

      {/* Live pairs + Base blue panel */}
      <section
        id="live"
        className="mx-auto grid max-w-6xl gap-5 px-4 py-10 sm:gap-6 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]"
      >

        <div data-guide="pairs" className="panel overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="live-dot h-2 w-2 rounded-full bg-[var(--bid)]" />
              <span className="font-semibold">Live stock pairs</span>
            </div>
            <div className="flex items-center gap-2">
              <BasisLogo size={14} className="h-3.5 w-3.5" alt="" />
              <span className="mono text-[10px] text-[var(--base-cerulean)]">
                market=rwa · Base
              </span>
            </div>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-3">
            {(preview.length
              ? preview
              : [
                  {
                    symbol: "ENERGY",
                    stockSymbol: "NVDA",
                    mcapUsd: 115000,
                    basisBps: 460,
                  },
                  {
                    symbol: "BLUECHIP",
                    stockSymbol: "NVDA",
                    mcapUsd: 1260000,
                    basisBps: 4910,
                  },
                  {
                    symbol: "CRYPTO",
                    stockSymbol: "NVDA",
                    mcapUsd: 6700,
                    basisBps: -480,
                  },
                ]
            ).map((row) => (
              <Link
                key={row.symbol}
                href="/discover"
                className="group rounded-2xl border border-[var(--line)] bg-black/60 p-4 transition hover:-translate-y-0.5 hover:border-[var(--base-blue-ui)]/55 hover:bg-black/80"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <PairAvatar
                      symbol={row.symbol}
                      stockSymbol={row.stockSymbol}
                      imageUrl={"imageUrl" in row ? row.imageUrl : undefined}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-bold tracking-tight">
                        {row.symbol}
                      </div>
                      <div className="text-[11px] text-[var(--steel)]">
                        /{row.stockSymbol}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <span className="mono text-sm font-medium">
                    {formatUsd(row.mcapUsd)}
                  </span>
                  <span
                    className={
                      row.basisBps >= 0
                        ? "mono text-sm text-[var(--ask)]"
                        : "mono text-sm text-[var(--bid)]"
                    }
                  >
                    {formatPct(row.basisBps / 100)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-[var(--base-blue-ui)] p-6 text-left shadow-[0_0_80px_rgba(0,82,255,0.35)]">
          {/* CTA band */}
          <div className="pointer-events-none absolute inset-0">
            <StocksMaxxingWave theme="blue" playbackRate={0.75} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--base-blue-ui)]/85 via-[var(--base-blue-ui)]/55 to-transparent" />
          <div className="relative z-[1]">
            <p className="mono text-[11px] uppercase tracking-[0.18em] text-white/70">
              Stock pairs on Base
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Trade the basis, not the noise.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Stock-paired markets on Uniswap v4 · quoted in Coinbase tokenized
              equities · traded from your wallet on Base.
            </p>
          </div>
        </div>
      </section>

      {/* Feature cards - photo-backed product previews */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-8 sm:px-6 sm:pb-10 md:grid-cols-3">
        {[
          {
            guide: "meter",
            icon: <Gauge className="text-[var(--base-cerulean)]" />,
            title: "Basis meter",
            body: "Know when a stock-paired coin is trading rich or cheap versus its quote stock.",
            visual: <VisualBasisMeter />,
          },
          {
            guide: "flow",
            icon: <Radio className="text-[var(--bid)]" />,
            title: "Live stock flow",
            body: "Discover only RWA / stock-paired markets - not the entire meme firehose.",
            visual: <VisualLiveFlow pairs={preview} />,
          },
          {
            guide: "afterhours",
            icon: <CandlestickChart className="text-[var(--amber)]" />,
            title: "After-hours aware",
            body: "US cash hours status and stale NAV warnings so overnight prints don’t fake you out.",
            visual: <VisualAfterHours />,
          },
        ].map((card, i) => (
          <motion.div
            key={card.title}
            data-guide={card.guide}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="panel overflow-hidden rounded-3xl"
          >
            <div className="relative h-48 overflow-hidden border-b border-[var(--line)] bg-[var(--gray-0)] sm:h-52">
              {card.visual}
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

      {/* Infra strip */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 sm:pb-10">
        <div className="panel relative overflow-hidden rounded-3xl">
          <div className="dot-grid absolute inset-0 opacity-20" />
          <div className="relative z-[1] grid gap-6 p-5 sm:gap-8 sm:p-6 md:grid-cols-2 md:items-center md:gap-10 md:p-10">
            <div>
              <p className="mono text-[11px] uppercase tracking-[0.18em] text-[var(--base-cerulean)]">
                Coinbase tokenized stocks
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Financial infrastructure for stock-pair traders.
              </h2>
              <p className="mt-3 text-sm text-[var(--fog)]">
                Basis runs on Base - connect a wallet, scan stock-paired markets,
                and trade against tokenized equities.
              </p>
            </div>
            <Link href="/discover" className="block transition hover:opacity-95">
              <VisualTerminalPreview pairs={preview} />
            </Link>
          </div>
        </div>
      </section>

      <BaseBrandSections />

      <SiteFooter />
    </div>
  );
}

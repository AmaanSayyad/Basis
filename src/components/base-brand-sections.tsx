"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { BrandVideo } from "@/components/brand-video";
import {
  VisualAfterHours,
  VisualProfileBook,
  VisualQuoteFilter,
  VisualWalletSettle,
} from "@/components/home-visuals";

/** Brand blocks — product visuals (not Base.org marketing screenshots). */
export function BaseBrandSections() {
  return (
    <div className="space-y-5 px-4 pb-6 sm:space-y-6 sm:px-6">
      {/* After-hours story */}
      <section className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--gray-5)]">
        <div className="grid gap-0 md:grid-cols-2 md:items-stretch">
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="text-sm font-medium text-[var(--base-cerulean)]">
              On Base
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              How stock pairs trade around the clock.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--fog)]">
              Cash markets sleep. Stock-paired launches on Base don&apos;t —
              Basis surfaces after-hours risk so overnight prints don&apos;t
              fake you out.
            </p>
          </div>
          <div className="relative min-h-[240px] border-t border-[var(--line)] md:min-h-full md:border-l md:border-t-0">
            <VisualAfterHours />
          </div>
        </div>
      </section>

      {/* Product feature grid */}
      <section className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="mono text-[11px] uppercase tracking-[0.18em] text-[var(--base-cerulean)]">
              Build on Base
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">
              Terminal, flow, and settlement.
            </h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              n: "01",
              title: "Discover stock pairs",
              body: "RWA launches quoted in tokenized equities — not the full meme firehose.",
              href: "/discover",
              media: "quote" as const,
            },
            {
              n: "02",
              guide: "trade",
              title: "Trade from your wallet",
              body: "Buy and sell with $ or % of bag. Approvals and swaps stay on Base.",
              href: "/discover",
              media: "wallet" as const,
            },
            {
              n: "03",
              guide: "book-card",
              title: "Track your book",
              body: "Profile PnL, open positions, and activity from swaps you place on Basis.",
              href: "/profile",
              media: "book" as const,
            },
          ].map((card, i) => (
            <motion.div
              key={card.n}
              data-guide={"guide" in card ? card.guide : undefined}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={card.href}
                className="panel block overflow-hidden rounded-3xl transition hover:border-[var(--base-blue-ui)]/40"
              >
                <div className="relative h-44 border-b border-[var(--line)] bg-black sm:h-48">
                  {card.media === "quote" ? (
                    <VisualQuoteFilter />
                  ) : card.media === "wallet" ? (
                    <VisualWalletSettle />
                  ) : (
                    <VisualProfileBook />
                  )}
                  <span className="absolute bottom-3 left-4 z-[1] mono text-xs text-[var(--base-cerulean)]">
                    {card.n}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="flex items-center gap-1.5 text-lg font-semibold">
                    {card.title}
                    <ArrowUpRight
                      size={16}
                      className="text-[var(--steel)]"
                    />
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--fog)]">
                    {card.body}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Case-study style partner cards — logos first */}
      <section className="mx-auto max-w-6xl">
        <h2 className="mb-4 text-2xl font-bold tracking-tight">
          Stack we trade against.
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              label: "Coinbase Tokenized Stocks",
              title: "Equities as quote assets on Base",
              logo: "/logos/coinbase.png",
              logoClass: "h-10 w-10 rounded-[22%]",
              bg: "/brand/trading-cards.png",
              href: "https://www.coinbase.com/tokenize",
            },
            {
              label: "o1 Exchange",
              title: "Stock-paired launches we index",
              logo: "/logos/o1-exchange-icon.svg",
              logoClass: "h-9 w-9",
              bg: "/brand/stocks-maxxing.jpg",
              href: "https://o1.exchange",
            },
            {
              label: "Uniswap v4",
              title: "Pools behind every basis print",
              logo: "/logos/uniswap.svg",
              logoClass: "h-9 w-9",
              bg: "/brand/halftone-lines.png",
              href: "https://uniswap.org",
            },
            {
              label: "GMGN",
              title: "Charts when TradingView can't",
              logo: "/logos/gmgn.png?v=2",
              logoClass: "h-9 w-9",
              bg: "/brand/agents-card-dots.png",
              href: "https://gmgn.ai/?chain=base",
            },
          ].map((c) => (
            <a
              key={c.label}
              href={c.href}
              target="_blank"
              rel="noreferrer"
              className="group relative flex min-h-[220px] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--gray-5)] p-6 transition hover:border-[var(--base-blue-ui)]/50 sm:min-h-[240px] sm:p-7"
            >
              <div className="absolute inset-0">
                <Image
                  src={c.bg}
                  alt=""
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/45" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-transparent to-transparent" />
              </div>
              <div className="relative z-[1] mb-8">
                <Image
                  src={c.logo}
                  alt={c.label}
                  width={40}
                  height={40}
                  className={`${c.logoClass} object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]`}
                  unoptimized
                />
              </div>
              <div className="relative z-[1] mt-auto">
                <p className="text-xs font-medium text-[var(--base-cerulean)]">
                  {c.label}
                </p>
                <h3 className="mt-2 flex items-center gap-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {c.title}
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-white/50 transition group-hover:text-white"
                  />
                </h3>
              </div>
            </a>
          ))}
        </div>
      </section>

      <BaseBlueCta />
    </div>
  );
}

export function BaseBlueCta() {
  return (
    <section className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[var(--base-blue-ui)]">
      <div className="pointer-events-none absolute inset-0">
        <BrandVideo
          src="/brand/cta-illustration.webm"
          playbackRate={0.75}
          fit="cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[var(--base-blue-ui)] via-[var(--base-blue-ui)]/70 to-[var(--base-blue-ui)]/25" />
      <div className="relative z-[1] p-5 sm:p-8 md:p-10">
        <h2 className="max-w-xl text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
          Start building on Base.
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">
          Fast, liquid, always on — stock-pair markets for traders who live in
          the basis.
        </p>
        <Link href="/discover" className="btn-white mt-6 inline-flex text-sm">
          <span className="base-square" />
          Start trading
        </Link>
      </div>
    </section>
  );
}

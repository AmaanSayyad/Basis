"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { StocksMaxxingWave } from "@/components/stocksmaxxing-wave";

/** Discover-style brand blocks — vaults, Spiko, agents, case studies, blue CTA. */
export function BaseBrandSections() {
  return (
    <div className="space-y-6 px-6 pb-6">
      {/* Vaults stack */}
      <section className="mx-auto grid max-w-6xl gap-4 overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--gray-0)] lg:grid-cols-2">
        <div className="relative min-h-[260px] lg:min-h-[340px]">
          <Image
            src="/brand/vaults-stack.png"
            alt="Vaults stack on Base"
            fill
            className="object-cover object-center"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent lg:hidden" />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <p className="mono text-[11px] uppercase tracking-[0.18em] text-[var(--base-cerulean)]">
            Stock-pair stack
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            From wallet to Base liquidity.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--fog)]">
            Basis sits where your app meets tokenized equities — scan RWA pairs,
            quote against Coinbase stocks, and settle swaps on Base.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[var(--fog)]">
            <li className="flex gap-2">
              <span className="text-[var(--base-cerulean)]">→</span>
              Stock tokens as the quote asset
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--base-cerulean)]">→</span>
              Basis meter for rich / cheap vs cash
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--base-cerulean)]">→</span>
              In-wallet buy &amp; sell — no middleman redirect
            </li>
          </ul>
        </div>
      </section>

      {/* Spiko-style story */}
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
            <Link href="/discover" className="btn-ghost mt-6 inline-flex w-fit text-sm">
              Open discover
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="relative min-h-[220px] md:min-h-full">
            <Image
              src="/brand/spiko-story.png"
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,transparent_20%,rgba(0,0,0,0.35)_100%)]" />
          </div>
        </div>
      </section>

      {/* Agents feature grid */}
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
              img: "/brand/agents-hero.png",
              href: "/discover",
            },
            {
              n: "02",
              title: "Trade from your wallet",
              body: "Buy and sell with $ or % of bag. Approvals and swaps stay on Base.",
              img: "/brand/agents-grid.png",
              href: "/discover",
            },
            {
              n: "03",
              title: "Track your book",
              body: "Profile PnL, open positions, and activity from swaps you place on Basis.",
              img: "/brand/docs.png",
              href: "/profile",
            },
          ].map((card, i) => (
            <motion.div
              key={card.n}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="panel overflow-hidden rounded-3xl"
            >
              <div className="relative h-36 border-b border-[var(--line)] bg-black sm:h-40">
                <Image
                  src={card.img}
                  alt=""
                  fill
                  className="object-cover object-center opacity-90"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute bottom-3 left-4 mono text-xs text-[var(--base-cerulean)]">
                  {card.n}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--fog)]">
                  {card.body}
                </p>
                <Link
                  href={card.href}
                  className="mt-4 inline-flex items-center gap-1 text-sm text-[var(--base-cerulean)] hover:underline"
                >
                  Open <ArrowUpRight size={13} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Case-study style partner cards */}
      <section className="mx-auto max-w-6xl">
        <h2 className="mb-4 text-2xl font-bold tracking-tight">
          Stack we trade against.
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              label: "Coinbase Tokenized Stocks",
              title: "Equities as quote assets on Base",
              img: "/brand/trading-cards.png",
              href: "https://www.coinbase.com/tokenize",
            },
            {
              label: "o1 Exchange",
              title: "Stock-paired launches we index",
              img: "/brand/stocks-maxxing.jpg",
              href: "https://o1.exchange",
            },
            {
              label: "Uniswap v4",
              title: "Pools behind every basis print",
              img: "/brand/halftone-lines.png",
              href: "https://uniswap.org",
            },
            {
              label: "GMGN + terminals",
              title: "Charts when TradingView can&apos;t",
              img: "/brand/agents-card-dots.png",
              href: "https://gmgn.ai/?chain=base",
            },
          ].map((c) => (
            <a
              key={c.label}
              href={c.href}
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--gray-5)] transition hover:border-[var(--base-blue-ui)]/50"
            >
              <div className="absolute inset-0 opacity-30">
                <Image
                  src={c.img}
                  alt=""
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />
              </div>
              <div className="relative z-[1] flex min-h-[180px] flex-col justify-end p-6">
                <p className="text-xs font-medium text-[var(--base-cerulean)]">
                  {c.label}
                </p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-white">
                  {c.title.replace(/&apos;/g, "'")}
                </h3>
                <span className="btn-ghost mt-4 inline-flex w-fit text-xs">
                  Case study
                  <ArrowUpRight size={12} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Blue CTA — Discover footer banner style */}
      <BaseBlueCta />
    </div>
  );
}

export function BaseBlueCta() {
  return (
    <section className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[var(--base-blue)]">
      <div className="pointer-events-none absolute inset-0 opacity-90">
        <StocksMaxxingWave theme="blue" playbackRate={0.75} />
      </div>
      <div className="dot-grid absolute inset-0 opacity-25" />
      <div className="relative z-[1] grid gap-6 p-8 md:grid-cols-[1.2fr_0.8fr] md:items-center md:p-10">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Start building on Base.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            Fast, liquid, always on — stock-pair markets for traders who live in
            the basis.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/discover" className="btn-white text-sm">
              <span className="base-square !bg-[var(--base-blue)]" />
              Enter discover
            </Link>
            <a
              href="/discover"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Discover
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <div className="relative hidden h-40 overflow-hidden rounded-2xl border border-white/15 md:block">
          <Image
            src="/brand/base-hero.png"
            alt=""
            fill
            className="object-cover opacity-80"
            unoptimized
          />
        </div>
      </div>
    </section>
  );
}

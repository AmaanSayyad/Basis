"use client";

import Image from "next/image";

const PARTNERS = [
  {
    name: "Basis",
    src: "/logos/basis.svg",
    href: "/",
  },
  {
    name: "o1 Exchange",
    src: "/logos/o1-exchange-icon.svg",
    href: "https://o1.exchange",
  },
  {
    name: "Coinbase Stocks",
    src: "/logos/coinbase.png",
    href: "https://www.coinbase.com/tokenize",
  },
  {
    name: "Base",
    src: "/logos/base-square.svg",
    href: "https://basescan.org",
  },
  {
    name: "Uniswap v4",
    src: "/logos/uniswap.svg",
    href: "https://uniswap.org",
  },
  {
    name: "GMGN",
    src: "/logos/gmgn.png?v=2",
    href: "https://gmgn.ai/?chain=base",
  },
  {
    name: "DEX Screener",
    src: "/logos/dexscreener.png",
    href: "https://dexscreener.com/base",
  },
  {
    name: "Axiom",
    src: "/logos/axiom.jpg",
    href: "https://axiom.trade",
  },
  {
    name: "Terminal",
    src: "/logos/padre.png",
    href: "https://trade.padre.gg",
  },
  {
    name: "Fomo",
    src: "/logos/fomo.png",
    href: "https://fomo.family",
  },
  {
    name: "Hydropump by Hydrex",
    src: "/logos/hydropump.webp",
    href: "https://hydrex.fi",
  },
  {
    name: "Clanker",
    src: "/logos/clanker.svg",
    href: "https://www.clanker.world",
  },
  {
    name: "Sento",
    src: "/logos/sento.svg",
    href: "/discover",
  },
  {
    name: "Bankr",
    src: "/logos/bankr.svg",
    href: "https://bankr.bot",
  },
  {
    name: "Stonks Exchange",
    src: "/logos/stonks-exchange.webp",
    href: "/discover",
  },
] as const;

function PartnerItem({
  name,
  src,
  href,
}: {
  name: string;
  src: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      title={name}
      className="group flex shrink-0 items-center gap-2.5 opacity-65 transition hover:opacity-100"
    >
      <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/5">
        <Image
          src={src}
          alt={name}
          width={24}
          height={24}
          className="h-6 w-6 object-contain"
          unoptimized
        />
      </span>
      <span className="text-[11px] font-medium tracking-[-0.01em] text-white/75 group-hover:text-white sm:text-[13px]">
        {name}
      </span>
    </a>
  );
}

export function PartnerStrip() {
  const loop = [...PARTNERS, ...PARTNERS];

  return (
    <section className="relative w-full overflow-hidden border-y border-white/10 bg-black">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-16 bg-gradient-to-r from-black to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-16 bg-gradient-to-l from-black to-transparent sm:w-24" />

      <div className="partner-marquee flex w-max items-center gap-10 py-4 pr-10 sm:gap-14 sm:py-5">
        {loop.map((p, i) => (
          <PartnerItem key={`${p.name}-${i}`} {...p} />
        ))}
      </div>
    </section>
  );
}

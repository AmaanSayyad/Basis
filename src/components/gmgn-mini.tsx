"use client";

import { useEffect, useRef, useState } from "react";
import { gmgnChartUrl } from "@/lib/tradingview";
import { cn } from "@/lib/utils";
import type { ChainMode } from "@/lib/chain-mode";
import { Sparkline } from "./sparkline";

function dexEmbed(tokenAddress: string, chain: ChainMode) {
  const path = chain === "solana" ? "solana" : "base";
  return `https://dexscreener.com/${path}/${tokenAddress}?embed=1&theme=dark&trades=0&info=0`;
}

/** Compact GMGN/Dex chart for launches without a TradingView equity. */
export function GmgnMini({
  tokenAddress,
  symbol,
  seed = 1,
  positive = true,
  className,
  chain = "base",
}: {
  tokenAddress: string;
  symbol?: string;
  seed?: number;
  positive?: boolean;
  className?: string;
  chain?: ChainMode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [source, setSource] = useState<"gmgn" | "dex">("gmgn");

  const src =
    source === "gmgn"
      ? gmgnChartUrl(tokenAddress, { interval: "15", chain })
      : dexEmbed(tokenAddress, chain);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setReady(false);
    setSource("gmgn");
  }, [tokenAddress, chain]);

  useEffect(() => {
    if (!inView || source !== "gmgn" || ready) return;
    const t = setTimeout(() => {
      setReady(false);
      setSource("dex");
    }, 4000);
    return () => clearTimeout(t);
  }, [inView, source, ready, tokenAddress]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "tv-mini relative h-12 w-[140px] overflow-hidden rounded-lg border border-[var(--line)] bg-black",
        className,
      )}
      title={`${symbol ?? "Token"} · GMGN`}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[7px]">
        <div
          className={cn(
            "absolute inset-0 z-[1] flex items-center justify-center px-2 transition-opacity duration-200",
            ready ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <Sparkline seed={seed} positive={positive} width={116} height={28} />
        </div>

        {inView && (
          <iframe
            key={src}
            src={src}
            title={`${symbol ?? "Token"} chart`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className={cn(
              "pointer-events-none absolute left-1/2 top-1/2 border-0 transition-opacity duration-300",
              ready ? "opacity-100" : "opacity-0",
            )}
            style={{
              width: 420,
              height: 280,
              transform: "translate(-50%, -42%) scale(0.38)",
              transformOrigin: "center center",
            }}
            onLoad={() => setReady(true)}
            onError={() => {
              if (source === "gmgn") {
                setReady(false);
                setSource("dex");
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

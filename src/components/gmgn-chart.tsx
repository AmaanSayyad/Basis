"use client";

import { useEffect, useRef, useState } from "react";
import { gmgnChartUrl } from "@/lib/tradingview";
import { cn } from "@/lib/utils";
import type { ChainMode } from "@/lib/chain-mode";

/** GMGN and DexScreener embeds stop filling the frame below this width. */
const EMBED_MIN_WIDTH = 640;

function dexScreenerEmbedUrl(tokenAddress: string, chain: ChainMode) {
  const path = chain === "solana" ? "solana" : "base";
  return `https://dexscreener.com/${path}/${tokenAddress}?embed=1&theme=dark&trades=0&info=0`;
}

/**
 * Token price chart. Tries GMGN kline first; falls back to DexScreener.
 * Narrow screens render the embed at a usable width and scale it to fit.
 */
export function GmgnChart({
  tokenAddress,
  symbol,
  className,
  height = 560,
  chain = "base",
}: {
  tokenAddress: string;
  symbol?: string;
  className?: string;
  height?: number;
  chain?: ChainMode;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [source, setSource] = useState<"gmgn" | "dex">("gmgn");
  const [frameWidth, setFrameWidth] = useState(0);

  const src =
    source === "gmgn"
      ? gmgnChartUrl(tokenAddress, { chain })
      : dexScreenerEmbedUrl(tokenAddress, chain);

  useEffect(() => {
    setReady(false);
    setSource("gmgn");
  }, [tokenAddress, chain]);

  useEffect(() => {
    if (source !== "gmgn" || ready) return;
    const t = setTimeout(() => {
      setReady(false);
      setSource("dex");
    }, 4500);
    return () => clearTimeout(t);
  }, [source, ready, tokenAddress, chain]);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const update = () => setFrameWidth(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scale =
    frameWidth > 0 && frameWidth < EMBED_MIN_WIDTH
      ? frameWidth / EMBED_MIN_WIDTH
      : 1;
  const iframeWidth = scale < 1 ? EMBED_MIN_WIDTH : "100%";
  const iframeHeight = scale < 1 ? height / scale : height;

  return (
    <div
      ref={frameRef}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[var(--line)] bg-black",
        className,
      )}
      style={{ height }}
    >
      {!ready && (
        <div className="absolute inset-0 z-[1] flex items-center justify-center bg-black">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-md bg-[var(--gray-10)]" />
            <span className="mono text-[10px] text-[var(--steel)]">
              Loading {symbol ?? "token"} chart…
            </span>
          </div>
        </div>
      )}
      <iframe
        key={src}
        src={src}
        title={`${symbol ?? "Token"} · ${source === "gmgn" ? "GMGN" : "DexScreener"}`}
        loading="eager"
        referrerPolicy="no-referrer-when-downgrade"
        allow="clipboard-write; fullscreen"
        className={cn(
          "absolute left-0 top-0 border-0 transition-opacity duration-300",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={{
          width: iframeWidth,
          height: iframeHeight,
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: "top left",
        }}
        onLoad={() => setReady(true)}
        onError={() => {
          if (source === "gmgn") {
            setReady(false);
            setSource("dex");
          }
        }}
      />
    </div>
  );
}

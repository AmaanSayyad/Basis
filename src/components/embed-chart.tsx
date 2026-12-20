"use client";

import { useEffect, useRef, useState } from "react";
import { gmgnChartUrl } from "@/lib/tradingview";
import { cn } from "@/lib/utils";
import type { ChainMode } from "@/lib/chain-mode";

/** DexScreener and GMGN embeds stop filling the frame below this width. */
const EMBED_MIN_WIDTH = 640;

type ChartSource = "dex" | "gmgn";

/** DexScreener embed. Mobile chart mode stays off so a 640px frame fills. */
export function dexScreenerEmbedUrl(address: string, chain: ChainMode) {
  const path = chain === "solana" ? "solana" : "base";
  const id = chain === "solana" ? address : address.toLowerCase();
  return `https://dexscreener.com/${path}/${id}?embed=1&theme=dark&trades=0&info=0`;
}

/**
 * DexScreener chart with an optional GMGN toggle.
 * Narrow screens load the embed at a usable width and scale it to the frame.
 */
export function EmbedChart({
  address,
  gmgnAddress,
  symbol,
  chain = "base",
  height,
  className,
  toggle = true,
}: {
  address: string;
  gmgnAddress?: string;
  symbol?: string;
  chain?: ChainMode;
  height?: number;
  className?: string;
  toggle?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState<ChartSource>("dex");
  const [ready, setReady] = useState(false);
  const [frame, setFrame] = useState({ width: 0, height: 0 });

  const src =
    source === "dex"
      ? dexScreenerEmbedUrl(address, chain)
      : gmgnChartUrl(gmgnAddress ?? address, { chain });

  useEffect(() => {
    setReady(false);
    setSource("dex");
  }, [address, chain]);

  useEffect(() => {
    setReady(false);
  }, [src]);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const update = () =>
      setFrame({ width: node.clientWidth, height: node.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scale =
    frame.width > 0 && frame.width < EMBED_MIN_WIDTH
      ? frame.width / EMBED_MIN_WIDTH
      : 1;
  const iframeWidth = scale < 1 ? EMBED_MIN_WIDTH : "100%";
  const iframeHeight =
    scale < 1 && frame.height > 0 ? frame.height / scale : "100%";

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {toggle ? (
        <div className="flex w-fit rounded-full border border-[var(--line)] bg-white/[0.03] p-0.5">
          {(
            [
              ["dex", "DexScreener"],
              ["gmgn", "GMGN"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSource(id)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold leading-none transition",
                source === id
                  ? "!bg-white !text-black"
                  : "text-[var(--steel)] hover:text-white",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <div
        ref={frameRef}
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border border-[var(--line)] bg-black",
          height ? "" : "pb-[125%] min-[1400px]:pb-[65%]",
        )}
        style={height ? { height } : undefined}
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
        {frame.width > 0 ? (
          <iframe
            key={src}
            src={src}
            title={`${symbol ?? "Token"} · ${source === "dex" ? "DexScreener" : "GMGN"}`}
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
          />
        ) : null}
      </div>
    </div>
  );
}

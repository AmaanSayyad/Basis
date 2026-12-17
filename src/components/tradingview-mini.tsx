"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { tradingViewSymbol } from "@/lib/tradingview";
import { cn } from "@/lib/utils";
import { Sparkline } from "./sparkline";

const TV_ORIGIN = "https://s.tradingview.com";
const MAX_CONCURRENT = 3;

let preconnected = false;
const waitQueue: Array<() => void> = [];
let inFlight = 0;

function ensurePreconnect() {
  if (preconnected || typeof document === "undefined") return;
  preconnected = true;
  for (const rel of ["preconnect", "dns-prefetch"] as const) {
    if (document.querySelector(`link[rel="${rel}"][href="${TV_ORIGIN}"]`)) continue;
    const link = document.createElement("link");
    link.rel = rel;
    link.href = TV_ORIGIN;
    if (rel === "preconnect") link.crossOrigin = "anonymous";
    document.head.appendChild(link);
  }
}

function acquireSlot(): Promise<void> {
  if (inFlight < MAX_CONCURRENT) {
    inFlight += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waitQueue.push(() => {
      inFlight += 1;
      resolve();
    });
  });
}

function releaseSlot() {
  inFlight = Math.max(0, inFlight - 1);
  const next = waitQueue.shift();
  if (next) next();
}

function miniEmbedSrc(symbol: string) {
  const config = {
    symbol,
    width: 220,
    height: 120,
    locale: "en",
    dateRange: "1D",
    colorTheme: "dark",
    isTransparent: true,
    autosize: false,
    chartOnly: true,
    noTimeScale: true,
  };
  return `${TV_ORIGIN}/embed-widget/mini-symbol-overview/?locale=en#${encodeURIComponent(JSON.stringify(config))}`;
}

/** Compact TradingView spark - lazy iframe + sparkline until ready. */
export function TradingViewMini({
  stockSymbol,
  seed = 1,
  positive = true,
  className,
}: {
  stockSymbol: string;
  seed?: number;
  positive?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const slotHeld = useRef(false);
  const [inView, setInView] = useState(false);
  const [canLoad, setCanLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const symbol = tradingViewSymbol(stockSymbol);
  const src = useMemo(() => miniEmbedSrc(symbol), [symbol]);

  useEffect(() => {
    ensurePreconnect();
  }, []);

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
      { rootMargin: "100px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;

    acquireSlot().then(() => {
      if (cancelled) {
        releaseSlot();
        return;
      }
      slotHeld.current = true;
      setCanLoad(true);
    });

    return () => {
      cancelled = true;
      if (slotHeld.current) {
        slotHeld.current = false;
        releaseSlot();
      }
    };
  }, [inView]);

  const finishSlot = () => {
    if (!slotHeld.current) return;
    slotHeld.current = false;
    releaseSlot();
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "tv-mini relative h-12 w-[140px] rounded-lg border border-[var(--line)] bg-black",
        className,
      )}
      title={`${stockSymbol} · TradingView`}
    >
      <div className="tv-mini-clip absolute inset-0 overflow-hidden rounded-[7px]">
        <div
          className={cn(
            "absolute inset-0 z-[1] flex items-center justify-center px-2 transition-opacity duration-200",
            ready ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <Sparkline seed={seed} positive={positive} width={116} height={28} />
        </div>

        {canLoad && (
          <iframe
            src={src}
            title={`${stockSymbol} chart`}
            loading="eager"
            referrerPolicy="no-referrer-when-downgrade"
            className={cn(
              "pointer-events-none absolute left-1/2 top-1/2 border-0 transition-opacity duration-300",
              ready ? "opacity-100" : "opacity-0",
            )}
            style={{
              width: 220,
              height: 120,
              transform: "translate(-50%, -46%) scale(0.72)",
              transformOrigin: "center center",
            }}
            onLoad={() => {
              setReady(true);
              finishSlot();
            }}
          />
        )}
      </div>
    </div>
  );
}

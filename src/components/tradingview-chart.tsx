"use client";

import { useMemo, useState } from "react";
import { tradingViewSymbol } from "@/lib/tradingview";
import { cn } from "@/lib/utils";

/** Full TradingView advanced chart for token terminal. */
export function TradingViewChart({
  stockSymbol,
  className,
  height = 560,
}: {
  stockSymbol: string;
  className?: string;
  height?: number;
}) {
  const [ready, setReady] = useState(false);
  const symbol = tradingViewSymbol(stockSymbol);

  const src = useMemo(() => {
    const config = {
      autosize: true,
      width: "100%",
      height: "100%",
      symbol,
      interval: "15",
      timezone: "America/New_York",
      theme: "dark",
      style: "1",
      locale: "en",
      enable_publishing: false,
      allow_symbol_change: true,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      calendar: false,
      hide_volume: false,
      support_host: "https://www.tradingview.com",
      backgroundColor: "#000000",
      gridColor: "rgba(255, 255, 255, 0.06)",
    };
    return `https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=en#${encodeURIComponent(JSON.stringify(config))}`;
  }, [symbol]);

  return (
    <div
      className={cn(
        "tradingview-widget-container relative overflow-hidden rounded-2xl border border-[var(--line)] bg-black",
        className,
      )}
      style={{ height }}
    >
      {!ready && (
        <div className="absolute inset-0 z-[1] flex items-center justify-center bg-black">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-md bg-[var(--gray-10)]" />
            <span className="mono text-[10px] text-[var(--steel)]">
              Loading {stockSymbol} chart…
            </span>
          </div>
        </div>
      )}
      <iframe
        key={src}
        src={src}
        title={`${stockSymbol} · TradingView`}
        loading="eager"
        referrerPolicy="no-referrer-when-downgrade"
        allow="fullscreen"
        className={cn(
          "block h-full w-full border-0 transition-opacity duration-300",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={{ width: "100%", height: "100%" }}
        onLoad={() => setReady(true)}
      />
    </div>
  );
}

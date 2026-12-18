"use client";

import { useEffect, useId, useRef } from "react";
import { tradingViewSymbol } from "@/lib/tradingview";
import { cn } from "@/lib/utils";

/** Full TradingView advanced chart for token terminal. */
export function TradingViewChart({
  stockSymbol,
  className,
  height = 420,
}: {
  stockSymbol: string;
  className?: string;
  height?: number;
}) {
  const id = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const symbol = tradingViewSymbol(stockSymbol);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = "";

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "calc(100% - 32px)";
    widget.style.width = "100%";
    el.appendChild(widget);

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: "15",
      timezone: "America/New_York",
      theme: "dark",
      style: "1",
      locale: "en",
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      calendar: false,
      hide_volume: false,
      support_host: "https://www.tradingview.com",
      backgroundColor: "rgba(0, 0, 0, 1)",
      gridColor: "rgba(255, 255, 255, 0.06)",
      allow_symbol_change: true,
    });
    el.appendChild(script);

    const credit = document.createElement("div");
    credit.className = "tradingview-widget-copyright";
    credit.innerHTML = `<a href="https://www.tradingview.com/symbols/${encodeURIComponent(symbol.replace(":", "-"))}/" rel="noopener nofollow" target="_blank"><span class="blue-text">${stockSymbol} chart</span></a><span class="trademark"> by TradingView</span>`;
    el.appendChild(credit);

    return () => {
      el.innerHTML = "";
    };
  }, [symbol, stockSymbol]);

  return (
    <div
      className={cn(
        "tradingview-widget-container overflow-hidden rounded-2xl border border-[var(--line)] bg-black",
        className,
      )}
      style={{ height }}
    >
      <div ref={containerRef} id={`tv-adv-${id}`} className="h-full w-full" />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import {
  createChart,
  type IChartApi,
  type ISeriesApi,
  type LineData,
  ColorType,
  AreaSeries,
} from "lightweight-charts";

function synthSeries(seed: number, points = 80): LineData[] {
  const data: LineData[] = [];
  let price = Math.max(seed, 0.00001);
  const now = Math.floor(Date.now() / 1000);
  for (let i = points; i >= 0; i--) {
    const drift = Math.sin(i / 7) * 0.012 + (Math.random() - 0.48) * 0.02;
    price = Math.max(price * (1 + drift), 0.0000001);
    data.push({ time: (now - i * 900) as unknown as LineData["time"], value: price });
  }
  return data;
}

export function PriceChart({
  priceUsd,
  positive,
}: {
  priceUsd: number;
  positive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  useEffect(() => {
    if (!ref.current) return;

    const chart = createChart(ref.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#8b9bb4",
        fontFamily: "IBM Plex Mono, monospace",
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.04)" },
        horzLines: { color: "rgba(255,255,255,0.04)" },
      },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, timeVisible: true },
      crosshair: {
        vertLine: { color: "rgba(200,245,74,0.35)" },
        horzLine: { color: "rgba(200,245,74,0.35)" },
      },
      height: 320,
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: positive === false ? "#ff5c7a" : "#c8f54a",
      topColor:
        positive === false ? "rgba(255,92,122,0.28)" : "rgba(200,245,74,0.28)",
      bottomColor: "rgba(0,0,0,0)",
      lineWidth: 2,
    });

    series.setData(synthSeries(priceUsd || 0.0001));
    chart.timeScale().fitContent();

    chartRef.current = chart;
    seriesRef.current = series;

    const onResize = () => {
      if (!ref.current) return;
      chart.applyOptions({ width: ref.current.clientWidth });
    };
    onResize();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      chart.remove();
    };
  }, [priceUsd, positive]);

  return <div ref={ref} className="h-[320px] w-full" />;
}

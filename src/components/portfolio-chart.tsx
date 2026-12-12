"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaSeries,
  ColorType,
  CrosshairMode,
  LineStyle,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type LineData,
  type MouseEventParams,
  type Time,
} from "lightweight-charts";
import type { PortfolioPoint } from "@/lib/trade-history";
import { cn, formatUsd } from "@/lib/utils";

export type ChartRange = "24h" | "7d" | "30d" | "all";

function filterRange(points: PortfolioPoint[], range: ChartRange) {
  if (!points.length || range === "all") return points;
  const now = Math.floor(Date.now() / 1000);
  const window =
    range === "24h" ? 86400 : range === "7d" ? 86400 * 7 : 86400 * 30;
  const cut = now - window;
  const filtered = points.filter((p) => p.t >= cut);
  return filtered.length ? filtered : points.slice(-2);
}

/** Add interpolated samples so short trade histories still look like a curve. */
function densify(
  rows: { time: number; value: number }[],
  segments = 10,
): LineData[] {
  if (rows.length < 2) {
    return rows.map((r) => ({
      time: r.time as Time,
      value: r.value,
    }));
  }
  const out: LineData[] = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i]!;
    const b = rows[i + 1]!;
    out.push({ time: a.time as Time, value: a.value });
    const dt = b.time - a.time;
    if (dt <= 0) continue;
    for (let s = 1; s < segments; s++) {
      const t = a.time + (dt * s) / segments;
      const v = a.value + ((b.value - a.value) * s) / segments;
      out.push({ time: Math.floor(t) as Time, value: v });
    }
  }
  const last = rows[rows.length - 1]!;
  out.push({ time: last.time as Time, value: last.value });

  // Dedupe identical times (LWC requires unique ascending times)
  const deduped: LineData[] = [];
  for (const p of out) {
    const t = p.time as number;
    const prev = deduped[deduped.length - 1];
    if (prev && (prev.time as number) === t) {
      deduped[deduped.length - 1] = p;
    } else if (!prev || t > (prev.time as number)) {
      deduped.push(p);
    }
  }
  return deduped;
}

export type ChartHover = {
  time: number;
  value: number;
} | null;

export function PortfolioChart({
  points,
  mode = "pnl",
  range = "all",
  className,
  height = 300,
  onHover,
}: {
  points: PortfolioPoint[];
  mode?: "pnl" | "value";
  range?: ChartRange;
  className?: string;
  height?: number;
  onHover?: (hover: ChartHover) => void;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const [ready, setReady] = useState(false);

  const raw = useMemo(() => {
    const rows = filterRange(points, range);
    return rows.map((p) => ({
      time: p.t,
      value: mode === "pnl" ? p.pnl : p.value,
    }));
  }, [points, range, mode]);

  const data = useMemo(() => densify(raw, 12), [raw]);
  const last = data.at(-1)?.value ?? 0;
  const positive = last >= 0;
  // Value mode stays Base blue; PnL uses bid/ask
  const line =
    mode === "value"
      ? "#3c8aff"
      : positive
        ? "#3dff9a"
        : "#ff5c7a";
  const top =
    mode === "value"
      ? "rgba(0, 82, 255, 0.45)"
      : positive
        ? "rgba(61, 255, 154, 0.35)"
        : "rgba(255, 92, 122, 0.32)";

  useEffect(() => {
    if (!ref.current) return;

    const chart = createChart(ref.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(255,255,255,0.45)",
        fontFamily: "var(--font-mono), IBM Plex Mono, ui-monospace, monospace",
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.035)", style: LineStyle.Dotted },
        horzLines: { color: "rgba(255,255,255,0.035)", style: LineStyle.Dotted },
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.12, bottom: 0.08 },
      },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 4,
      },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: {
          color: "rgba(60, 138, 255, 0.55)",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#0052ff",
        },
        horzLine: {
          color: "rgba(60, 138, 255, 0.35)",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#0052ff",
        },
      },
      handleScroll: { vertTouchDrag: false },
      height,
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: line,
      topColor: top,
      bottomColor: "rgba(0,0,0,0)",
      lineWidth: 3,
      crosshairMarkerRadius: 5,
      crosshairMarkerBorderColor: "#fff",
      crosshairMarkerBorderWidth: 2,
      crosshairMarkerBackgroundColor: line,
      priceLineVisible: true,
      lastValueVisible: true,
      priceLineColor: line,
      priceLineWidth: 1,
      priceLineStyle: LineStyle.SparseDotted,
    });

    if (mode === "pnl") {
      series.createPriceLine({
        price: 0,
        color: "rgba(255,255,255,0.2)",
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: "0",
      });
    }

    if (data.length) {
      series.setData(data);
      chart.timeScale().fitContent();
    }

    // Mark real trade timestamps (pre-densify) as dots
    if (raw.length > 1) {
      createSeriesMarkers(
        series,
        raw.slice(1, -1).map((r, i) => ({
          time: r.time as Time,
          position: "inBar" as const,
          color: line,
          shape: "circle" as const,
          size: 0.6,
          id: `t-${i}`,
        })),
      );
    }

    const onMove = (param: MouseEventParams<Time>) => {
      if (!param.time || !param.seriesData.size) {
        onHover?.(null);
        return;
      }
      const point = param.seriesData.get(series) as
        | { value?: number }
        | undefined;
      if (point?.value == null) {
        onHover?.(null);
        return;
      }
      onHover?.({
        time: param.time as number,
        value: point.value,
      });
    };
    chart.subscribeCrosshairMove(onMove);

    chartRef.current = chart;
    seriesRef.current = series;
    setReady(true);

    const onResize = () => {
      if (!ref.current) return;
      chart.applyOptions({ width: ref.current.clientWidth });
    };
    onResize();
    const ro = new ResizeObserver(onResize);
    ro.observe(ref.current);

    return () => {
      chart.unsubscribeCrosshairMove(onMove);
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      setReady(false);
      onHover?.(null);
    };
  }, [data, height, line, mode, onHover, raw, top]);

  if (!points.length) {
    return (
      <div
        className={cn(
          "relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] bg-black/40",
          className,
        )}
        style={{ height }}
      >
        <motion.div
          className="pointer-events-none absolute inset-0"
          animate={{
            background: [
              "radial-gradient(ellipse at 20% 40%, rgba(0,82,255,0.18), transparent 55%)",
              "radial-gradient(ellipse at 80% 60%, rgba(60,138,255,0.16), transparent 55%)",
              "radial-gradient(ellipse at 20% 40%, rgba(0,82,255,0.18), transparent 55%)",
            ],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-20" />
        <p className="relative text-sm font-medium text-white">
          Equity curve unlocks after your first fill
        </p>
        <p className="relative mt-1 text-xs text-[var(--steel)]">
          PnL and mark value plot here automatically
        </p>
      </div>
    );
  }

  return (
    <div
      ref={shellRef}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[var(--line)] bg-black/30",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background: positive
            ? mode === "value"
              ? "radial-gradient(ellipse at 30% 0%, rgba(0,82,255,0.22), transparent 55%)"
              : "radial-gradient(ellipse at 30% 0%, rgba(61,255,154,0.12), transparent 55%)"
            : "radial-gradient(ellipse at 30% 0%, rgba(255,92,122,0.14), transparent 55%)",
        }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.35 }}
        ref={ref}
        className="relative w-full"
        style={{ height }}
      />
    </div>
  );
}

export function formatChartHoverTime(ts: number) {
  try {
    return new Date(ts * 1000).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function formatChartValue(value: number, mode: "pnl" | "value") {
  if (mode === "pnl") {
    const sign = value >= 0 ? "+" : "";
    return `${sign}${formatUsd(value)}`;
  }
  return formatUsd(value);
}

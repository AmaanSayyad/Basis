"use client";

import { cn } from "@/lib/utils";

export function BasisMeter({
  bps,
  stockSymbol,
  size = "md",
  showScale = false,
}: {
  bps: number;
  stockSymbol: string;
  size?: "sm" | "md" | "lg";
  showScale?: boolean;
}) {
  const pct = bps / 100;
  const rich = bps > 25;
  const cheap = bps < -25;
  const label = rich ? "RICH" : cheap ? "CHEAP" : "FAIR";
  const clamped = Math.max(-100, Math.min(100, pct));
  const left = 50 + clamped / 2;
  const scale = size === "lg" || showScale;

  return (
    <div className={cn("w-full", scale ? "space-y-2.5" : "space-y-1.5")}>
      <div className="flex items-center justify-between gap-3">
        <span
          className={cn(
            "uppercase tracking-wider text-[var(--steel)]",
            size === "lg" ? "text-[11px]" : "text-[10px]",
          )}
        >
          basis · {stockSymbol}
        </span>
        <span
          className={cn(
            "mono font-semibold tabular-nums",
            size === "lg" ? "text-sm" : "text-[10px]",
            rich && "text-[var(--ask)]",
            cheap && "text-[var(--bid)]",
            !rich && !cheap && "text-[var(--base-cerulean)]",
          )}
        >
          {pct >= 0 ? "+" : ""}
          {pct.toFixed(1)}% · {label}
        </span>
      </div>

      <div
        className={cn(
          "relative overflow-visible rounded-full bg-[var(--gray-10)]",
          size === "lg" ? "h-2.5" : "h-2",
        )}
      >
        <div className="absolute inset-y-0 left-0 w-1/2 rounded-l-full bg-gradient-to-r from-[rgba(61,255,154,0.45)] via-[rgba(61,255,154,0.12)] to-transparent" />
        <div className="absolute inset-y-0 right-0 w-1/2 rounded-r-full bg-gradient-to-l from-[rgba(255,92,122,0.45)] via-[rgba(255,92,122,0.12)] to-transparent" />
        <div
          className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/20"
          aria-hidden
        />
        <div
          className={cn(
            "absolute top-1/2 z-[1] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-[var(--base-blue-ui)] shadow-[0_0_14px_var(--glow)]",
            size === "lg" ? "h-3.5 w-3.5" : "h-3 w-3",
          )}
          style={{ left: `${left}%` }}
        />
      </div>

      {scale && (
        <div className="flex justify-between px-0.5 font-medium uppercase tracking-[0.12em] text-[9px] text-[var(--steel)]">
          <span className="text-[var(--bid)]">Cheap</span>
          <span>Fair</span>
          <span className="text-[var(--ask)]">Rich</span>
        </div>
      )}
    </div>
  );
}

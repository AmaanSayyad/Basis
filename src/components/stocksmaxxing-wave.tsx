"use client";

import { BrandVideo } from "@/components/brand-video";
import { cn } from "@/lib/utils";

const THEME_SRC: Record<string, string> = {
  lines: "/brand/lines-hero.webm",
  blue: "/brand/cta-illustration.webm",
  dark: "/brand/stocksmaxxing-halftone.mp4",
  agents: "/brand/agents-bg.webm",
};

/**
 * Brand motion backdrop. Falls back to the Basis wave SVG when media is missing.
 */
export function StocksMaxxingWave({
  className,
  theme = "lines",
  playbackRate = 0.8,
}: {
  className?: string;
  theme?: keyof typeof THEME_SRC | string;
  playbackRate?: number;
}) {
  const src = THEME_SRC[theme] ?? THEME_SRC.lines;

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden bg-black",
        className,
      )}
      aria-hidden
    >
      <BrandVideo src={src!} playbackRate={playbackRate} fit="cover" />
      {/* Always-on SVG atmosphere so empty media never looks broken */}
      <img
        src="/brand/wave.svg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-50 mix-blend-screen"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />
    </div>
  );
}

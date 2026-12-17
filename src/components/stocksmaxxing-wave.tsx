"use client";

import { BrandVideo } from "@/components/brand-video";
import { cn } from "@/lib/utils";

/**
 * Brand stocksmaxxing / CTA media - played as-is (no canvas rewrite).
 * - dark: stocksmaxxing-halftone.mp4 (source for VideoShader on Base)
 * - blue: cta-illustration.webm (homepage “Start building” banner source)
 * - lines: lines-small_16x9.webm
 * - agents: agents-bg.webm
 */
export function StocksMaxxingWave({
  className,
  playbackRate = 0.85,
  theme = "dark",
}: {
  className?: string;
  playbackRate?: number;
  theme?: "dark" | "blue" | "lines" | "agents";
}) {
  if (theme === "blue") {
    return (
      <BrandVideo
        src="/brand/cta-illustration.webm"
        className={className}
        playbackRate={playbackRate}
        fit="cover"
      />
    );
  }

  if (theme === "lines") {
    return (
      <BrandVideo
        src="/brand/lines-small.webm?v=3"
        className={className}
        playbackRate={playbackRate}
        fit="cover"
        videoClassName="object-center scale-105"
      />
    );
  }

  if (theme === "agents") {
    return (
      <BrandVideo
        src="/brand/agents-bg.webm"
        className={className}
        playbackRate={playbackRate}
        fit="cover"
        videoClassName="scale-110"
      />
    );
  }

  return (
    <BrandVideo
      src="/brand/stocksmaxxing-halftone.mp4"
      className={cn("bg-white", className)}
      playbackRate={playbackRate}
      fit="cover"
    />
  );
}

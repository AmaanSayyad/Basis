"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type BrandVideoProps = {
  src: string;
  className?: string;
  videoClassName?: string;
  playbackRate?: number;
  /** object-fit for the video element */
  fit?: "cover" | "contain" | "fill";
};

/** Plays brand media as-is (muted, looped). */
export function BrandVideo({
  src,
  className,
  videoClassName,
  playbackRate = 1,
  fit = "cover",
}: BrandVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.playbackRate = playbackRate;
    const play = () => {
      void el.play().catch(() => {});
    };
    el.addEventListener("canplay", play);
    play();
    return () => el.removeEventListener("canplay", play);
  }, [playbackRate, src]);

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
      aria-hidden
    >
      <video
        ref={ref}
        src={src}
        className={cn(
          // Explicit size beats global video max-width rules; cover fills tall phones
          "absolute left-1/2 top-1/2 h-full w-full min-h-full min-w-full max-w-none -translate-x-1/2 -translate-y-1/2",
          fit === "cover" && "object-cover",
          fit === "contain" && "object-contain",
          fit === "fill" && "object-fill",
          videoClassName,
        )}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
      />
    </div>
  );
}

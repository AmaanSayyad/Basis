"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type BrandVideoProps = {
  src: string;
  className?: string;
  videoClassName?: string;
  playbackRate?: number;
  fit?: "cover" | "contain" | "fill";
};

/** Plays brand media as-is (muted, looped). Silently no-ops if the asset 404s. */
export function BrandVideo({
  src,
  className,
  videoClassName,
  playbackRate = 1,
  fit = "cover",
}: BrandVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ok, setOk] = useState(true);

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

  if (!ok) return null;

  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden
    >
      <video
        ref={ref}
        src={src}
        className={cn(
          "absolute inset-0 h-full w-full",
          fit === "cover" && "object-cover",
          fit === "contain" && "object-contain",
          fit === "fill" && "object-fill",
          videoClassName,
        )}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        onError={() => setOk(false)}
      />
    </div>
  );
}

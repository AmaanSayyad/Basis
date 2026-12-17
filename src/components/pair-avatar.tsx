"use client";

import Image from "next/image";
import { useState } from "react";
import { googleLogoUrl, stockDomain, stockLogoUrl } from "@/lib/logos";
import { cn } from "@/lib/utils";

type Props = {
  symbol: string;
  stockSymbol: string;
  /** Optional meme/token art - only used if it loads; never letter monograms. */
  imageUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZES = {
  sm: { box: "h-8 w-8", px: 32, badge: 14, badgeCls: "h-3.5 w-3.5" },
  md: { box: "h-9 w-9", px: 36, badge: 16, badgeCls: "h-4 w-4" },
  lg: { box: "h-11 w-11", px: 44, badge: 18, badgeCls: "h-[18px] w-[18px]" },
} as const;

/**
 * Real logos only: Google company mark for the quote stock as primary.
 * Optional token image as secondary badge. No letter monograms.
 */
export function PairAvatar({
  symbol,
  stockSymbol,
  imageUrl,
  size = "md",
  className,
}: Props) {
  const s = SIZES[size];
  const [tokenFailed, setTokenFailed] = useState(false);
  const [stockFailed, setStockFailed] = useState(false);

  const primary = stockLogoUrl(stockSymbol);
  const domain = stockDomain(stockSymbol);
  const stockFallback = domain ? googleLogoUrl(domain) : primary;
  const showToken = Boolean(imageUrl) && !tokenFailed;

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {!stockFailed ? (
        <Image
          src={primary}
          alt={stockSymbol}
          width={s.px}
          height={s.px}
          className={cn(
            "rounded-full border border-[var(--line)] bg-black object-cover",
            s.box,
          )}
          unoptimized
          onError={() => setStockFailed(true)}
        />
      ) : (
        <Image
          src={stockFallback}
          alt={stockSymbol}
          width={s.px}
          height={s.px}
          className={cn(
            "rounded-full border border-[var(--line)] bg-black object-cover",
            s.box,
          )}
          unoptimized
        />
      )}
      {showToken ? (
        <Image
          src={imageUrl!}
          alt={symbol}
          width={s.badge}
          height={s.badge}
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full border border-black bg-black object-cover",
            s.badgeCls,
          )}
          unoptimized
          onError={() => setTokenFailed(true)}
        />
      ) : null}
    </span>
  );
}

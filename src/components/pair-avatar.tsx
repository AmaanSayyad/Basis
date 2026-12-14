"use client";

import { useState } from "react";
import { resolveTokenLogo, stockLogoUrl } from "@/lib/logos";
import { cn } from "@/lib/utils";

type Props = {
  symbol: string;
  stockSymbol: string;
  /** Token art from feed; overridden by Google-curated marks when known. */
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
 * Real logos only — no letter monograms.
 * Primary: token image (Google / CDN / feed). Fallback: quote mark.
 * Badge: quote asset (ETH/USDC) or equity stock mark.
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
  const [badgeFailed, setBadgeFailed] = useState(false);
  const quoteSrc = stockLogoUrl(stockSymbol) || "/logos/quotes/BASE.svg";
  const tokenSrc = resolveTokenLogo(symbol, imageUrl);
  const useToken = Boolean(tokenSrc) && !tokenFailed;
  const primary = (useToken ? tokenSrc : quoteSrc) || "/logos/quotes/BASE.svg";
  const badgeSrc = badgeFailed ? "/logos/quotes/BASE.svg" : quoteSrc;

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={primary}
        src={primary}
        alt={useToken ? symbol : stockSymbol}
        width={s.px}
        height={s.px}
        className={cn(
          "rounded-full border border-[var(--line)] bg-black object-cover",
          s.box,
        )}
        onError={() => {
          if (useToken) setTokenFailed(true);
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={badgeSrc}
        src={badgeSrc}
        alt={stockSymbol}
        width={s.badge}
        height={s.badge}
        className={cn(
          "absolute -bottom-0.5 -right-0.5 rounded-full border border-black bg-black object-cover",
          s.badgeCls,
        )}
        onError={() => setBadgeFailed(true)}
      />
    </span>
  );
}

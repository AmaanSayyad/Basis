"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { BASIS_TOKEN_CA, shortCa } from "@/lib/token";

export function CopyCa({
  address = BASIS_TOKEN_CA,
  className,
  compact = false,
}: {
  address?: string;
  className?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={address}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-[var(--fog)] transition hover:border-[rgba(60,138,255,0.45)] hover:text-white",
        className,
      )}
    >
      {copied ? (
        <Check size={12} className="text-[var(--bid)]" />
      ) : (
        <Copy size={12} />
      )}
      <span>{compact ? shortCa(address) : address}</span>
      <span className="sr-only">{copied ? "Copied" : "Copy contract address"}</span>
    </button>
  );
}

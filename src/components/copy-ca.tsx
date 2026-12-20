"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { shortCa } from "@/lib/token";

export function CopyCa({
  address,
  className,
  compact = false,
  layout = "pill",
  label,
}: {
  address: string;
  className?: string;
  compact?: boolean;
  layout?: "pill" | "row";
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  function markCopied() {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      markCopied();
      return;
    } catch {
      const field = document.createElement("textarea");
      field.value = address;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      if (copied) markCopied();
    }
  }

  if (layout === "row") {
    return (
      <button
        type="button"
        onClick={copy}
        title={address}
        className={cn(
          "flex min-h-11 w-full items-center gap-3 rounded-xl border border-[var(--line)] bg-black/40 px-3 py-2 text-left transition hover:border-[var(--line-strong)] hover:bg-white/[0.04]",
          className,
        )}
      >
        {label ? (
          <span className="w-9 shrink-0 text-[11px] uppercase tracking-[0.12em] text-[var(--gray-40)]">
            {label}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-white">
          {compact ? shortCa(address, 8, 6) : address}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[var(--gray-60)]">
          {copied ? (
            <Check size={13} className="text-[var(--bid)]" />
          ) : (
            <Copy size={13} />
          )}
          {copied ? "Copied" : "Copy"}
        </span>
        <span className="sr-only">
          {copied ? "Copied" : `Copy ${label ?? "address"}`}
        </span>
      </button>
    );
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

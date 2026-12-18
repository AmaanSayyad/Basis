"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function EligibilityBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="relative z-50 border-b border-[var(--line)] bg-[rgba(0,82,255,0.12)] px-4 py-2 text-center text-xs text-[var(--base-cerulean)] sm:text-sm">
      <span className="mono">
        Coinbase tokenized stocks & stock-paired markets are for eligible
        non-U.S. users only. Not available to U.S. persons.
      </span>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => setOpen(false)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--base-cerulean)]/80 hover:bg-white/5"
      >
        <X size={14} />
      </button>
    </div>
  );
}

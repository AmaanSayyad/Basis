import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Human-readable USD - never scientific notation. */
export function formatUsd(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "-";
  if (value === 0) return "$0.00";

  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (abs >= 1_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    const k = abs / 1_000;
    return `${sign}$${k >= 100 ? k.toFixed(0) : k.toFixed(1)}K`;
  }
  if (abs >= 1) {
    return `${sign}$${abs.toFixed(digits)}`;
  }
  if (abs >= 0.01) {
    return `${sign}$${abs.toFixed(Math.max(digits, 4))}`;
  }
  if (abs >= 0.0001) {
    return `${sign}$${trimTrailingZeros(abs.toFixed(6))}`;
  }

  // Tiny marks e.g. $0.0000389 - enough decimals for ~4 significant digits
  const leadingZeros = Math.floor(-Math.log10(abs));
  const decimals = Math.min(12, leadingZeros + 3);
  return `${sign}$${trimTrailingZeros(abs.toFixed(decimals))}`;
}

function trimTrailingZeros(s: string): string {
  if (!s.includes(".")) return s;
  return s.replace(/(\.\d*?[1-9])0+$/, "$1").replace(/\.0+$/, "");
}

/** Token / share amounts - readable, no scientific notation. */
export function formatAmount(value: number, maxFrac = 6): string {
  if (!Number.isFinite(value)) return "-";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}K`;
  if (abs >= 1) {
    return `${sign}${trimTrailingZeros(abs.toFixed(Math.min(maxFrac, 4)))}`;
  }
  if (abs >= 0.0001) {
    return `${sign}${trimTrailingZeros(abs.toFixed(maxFrac))}`;
  }
  const leadingZeros = Math.floor(-Math.log10(abs));
  const decimals = Math.min(12, leadingZeros + 3);
  return `${sign}${trimTrailingZeros(abs.toFixed(decimals))}`;
}

export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "-";
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toFixed(0);
}

export function formatPct(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "-";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function formatAge(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms < 0) return "now";
  const mins = Math.floor(ms / 60_000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export function shortAddr(addr: string): string {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function isUsMarketOpen(now = new Date()): boolean {
  const et = new Date(
    now.toLocaleString("en-US", { timeZone: "America/New_York" }),
  );
  const day = et.getDay();
  if (day === 0 || day === 6) return false;
  const minutes = et.getHours() * 60 + et.getMinutes();
  return minutes >= 9 * 60 + 30 && minutes < 16 * 60;
}

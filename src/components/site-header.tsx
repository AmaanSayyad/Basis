"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { ConnectWallet } from "@/components/connect-wallet";

export function SiteHeader({
  solid = false,
  marketOpen,
}: {
  solid?: boolean;
  marketOpen?: boolean;
}) {
  const pathname = usePathname();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-[var(--line)]",
        solid ? "bg-black/90 backdrop-blur-xl" : "bg-black/70 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="base-square" aria-hidden />
            <span className="text-lg font-bold tracking-tight lowercase">basis</span>
            <span className="hidden text-[10px] uppercase tracking-[0.18em] text-[var(--steel)] sm:inline">
              on base
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink
              href="/discover"
              active={pathname.startsWith("/discover") || pathname.startsWith("/token")}
            >
              Discover
            </NavLink>
            <NavLink href="/discover?tab=feed">Feed</NavLink>
            <a
              href="https://launch.o1.exchange/?market=rwa"
              target="_blank"
              rel="noreferrer"
              className="rounded-full px-3 py-1.5 text-sm text-[var(--fog)] transition hover:bg-white/5 hover:text-white"
            >
              Launch on o1
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {typeof marketOpen === "boolean" && (
            <div className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-white/[0.03] px-3 py-1 text-xs text-[var(--fog)] sm:flex">
              <span
                className={cn(
                  "live-dot h-1.5 w-1.5 rounded-full",
                  marketOpen ? "bg-[var(--bid)]" : "bg-[var(--amber)]",
                )}
              />
              <Activity size={12} className="text-[var(--steel)]" />
              <span className="mono">
                {marketOpen ? "US cash open" : "After hours"}
              </span>
            </div>
          )}
          <ConnectWallet />
        </div>
      </div>
    </header>
  );
}

function NavLink({
  href,
  children,
  active,
}: {
  href: string;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full px-3 py-1.5 text-sm transition",
        active
          ? "bg-[var(--signal-dim)] text-white"
          : "text-[var(--fog)] hover:bg-white/5 hover:text-white",
      )}
    >
      {children}
    </Link>
  );
}

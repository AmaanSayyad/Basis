"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppKitNetworkButton } from "@reown/appkit/react";
import { BasisLogo } from "@/components/basis-logo";
import { ConnectWallet } from "@/components/connect-wallet";
import { NavSearch } from "@/components/nav-search";

export function SiteHeader({
  solid = false,
  marketOpen,
}: {
  solid?: boolean;
  marketOpen?: boolean;
}) {
  const pathname = usePathname();
  const [mobileSearch, setMobileSearch] = useState(false);

  useEffect(() => {
    setMobileSearch(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-[var(--line)] pt-[env(safe-area-inset-top,0px)]",
          solid ? "bg-black/90 backdrop-blur-xl" : "bg-black/70 backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-2 px-3 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 shrink-0 items-center gap-3 sm:gap-5">
            <Link href="/" className="group flex items-center gap-2">
              <BasisLogo
                size={24}
                className="h-6 w-6 shadow-[0_0_16px_rgba(0,82,255,0.35)] transition group-hover:shadow-[0_0_22px_rgba(0,82,255,0.55)]"
              />
              <span className="text-lg font-bold tracking-tight lowercase">
                basis
              </span>
            </Link>
            <nav className="hidden items-center gap-1 sm:flex">
              <NavLink
                href="/discover"
                active={
                  pathname.startsWith("/discover") ||
                  pathname.startsWith("/token")
                }
              >
                Discover
              </NavLink>
              <NavLink
                href="/profile"
                active={pathname.startsWith("/profile")}
              >
                Profile
              </NavLink>
              <a
                href="https://x.com/Basisbrown"
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-3 py-1.5 text-sm text-[var(--steel)] transition hover:bg-white/[0.06] hover:text-white"
              >
                X
              </a>
              <a
                href="https://github.com/AmaanSayyad/Basis"
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-3 py-1.5 text-sm text-[var(--steel)] transition hover:bg-white/[0.06] hover:text-white"
              >
                GitHub
              </a>
            </nav>
          </div>

          <Suspense
            fallback={
              <div className="relative mx-1 hidden min-w-0 flex-1 md:block lg:mx-4 lg:max-w-xl">
                <Search
                  size={15}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--steel)]"
                />
                <div className="h-9 w-full rounded-full border border-[var(--line)] bg-[var(--gray-0)]" />
              </div>
            }
          >
            <NavSearch className="mx-1 hidden md:block lg:mx-4 lg:max-w-xl" />
          </Suspense>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
            {typeof marketOpen === "boolean" && (
              <div className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-white/[0.03] px-3 py-1 text-xs text-[var(--fog)] lg:flex">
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
            <button
              type="button"
              aria-label={mobileSearch ? "Close search" : "Search"}
              onClick={() => setMobileSearch((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--fog)] transition hover:text-white md:hidden"
            >
              {mobileSearch ? <X size={16} /> : <Search size={16} />}
            </button>
            <div className="hidden sm:block">
              <AppKitNetworkButton />
            </div>
            <ConnectWallet />
          </div>
        </div>

        {mobileSearch && (
          <div className="border-t border-[var(--line)] px-3 py-2 md:hidden">
            <Suspense fallback={null}>
              <NavSearch />
            </Suspense>
          </div>
        )}
      </header>

      {/* Thumb-friendly mobile nav */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-black/92 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-xl sm:hidden"
      >
        <div className="mx-auto grid h-14 max-w-lg grid-cols-3">
          <MobileTab href="/" label="Home" active={pathname === "/"} />
          <MobileTab
            href="/discover"
            label="Discover"
            active={
              pathname.startsWith("/discover") || pathname.startsWith("/token")
            }
          />
          <MobileTab
            href="/profile"
            label="Profile"
            active={pathname.startsWith("/profile")}
          />
        </div>
      </nav>
    </>
  );
}

function MobileTab({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition",
        active ? "text-white" : "text-[var(--steel)]",
      )}
    >
      <span
        className={cn(
          "h-1 w-8 rounded-full transition",
          active ? "bg-[var(--base-blue-ui)]" : "bg-transparent",
        )}
      />
      {label}
    </Link>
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

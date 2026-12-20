"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppKitNetworkButton, useAppKit } from "@reown/appkit/react";
import { BasisLogo } from "@/components/basis-logo";
import { ConnectWallet } from "@/components/connect-wallet";
import { NavSearch } from "@/components/nav-search";
import { GuideButton } from "@/components/guide-tour";
import { useChainMode } from "@/hooks/useChainMode";

export function SiteHeader({
  solid = false,
  marketOpen,
}: {
  solid?: boolean;
  marketOpen?: boolean;
}) {
  const pathname = usePathname();
  const [mobileSearch, setMobileSearch] = useState(false);
  const { isSolana } = useChainMode();
  const { open } = useAppKit();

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
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-1.5 overflow-x-clip px-3 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 shrink items-center gap-2 sm:gap-5">
            <Link href="/" className="group flex min-w-0 items-center gap-2">
              <BasisLogo
                size={24}
                className="h-6 w-6 shrink-0 shadow-[0_0_16px_rgba(0,82,255,0.35)] transition group-hover:shadow-[0_0_22px_rgba(0,82,255,0.55)]"
              />
              <span className="hidden truncate text-lg font-bold tracking-tight lowercase min-[400px]:inline">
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
                href="/stake"
                active={pathname.startsWith("/stake")}
              >
                Stake
              </NavLink>
              <NavLink
                href="/profile"
                active={pathname.startsWith("/profile")}
              >
                Profile
              </NavLink>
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

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            <div
              data-guide="session"
              title={
                isSolana
                  ? "Solana mainnet"
                  : marketOpen === false
                    ? "After hours"
                    : "US cash open"
              }
              className="flex h-9 items-center gap-1.5 rounded-full border border-[var(--line)] bg-white/[0.03] px-2 text-xs text-[var(--fog)] sm:gap-2 sm:px-3"
            >
              <span
                className={cn(
                  "live-dot h-1.5 w-1.5 shrink-0 rounded-full",
                  isSolana
                    ? "bg-[#9945FF]"
                    : marketOpen === false
                      ? "bg-[var(--amber)]"
                      : "bg-[var(--bid)]",
                )}
              />
              <Activity size={12} className="hidden text-[var(--steel)] sm:inline" />
              <span className="mono hidden whitespace-nowrap sm:inline">
                {isSolana
                  ? "Solana mainnet"
                  : marketOpen === false
                    ? "After hours"
                    : "US cash open"}
              </span>
              <span className="mono whitespace-nowrap sm:hidden">
                {isSolana ? "SOL" : marketOpen === false ? "AH" : "Open"}
              </span>
            </div>
            <GuideButton className="inline-flex h-9 !px-2.5 text-xs sm:!px-3 sm:text-sm" />
            <button
              type="button"
              aria-label={mobileSearch ? "Close search" : "Search"}
              onClick={() => setMobileSearch((v) => !v)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--fog)] transition hover:text-white md:hidden"
            >
              {mobileSearch ? <X size={16} /> : <Search size={16} />}
            </button>
            <button
              type="button"
              aria-label="Switch network"
              onClick={() => open({ view: "Networks" })}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-white/[0.03] sm:hidden"
            >
              <span
                className={cn(
                  "live-dot h-1.5 w-1.5 rounded-full",
                  isSolana ? "bg-[#9945FF]" : "bg-[var(--bid)]",
                )}
              />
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
        <div className="mx-auto grid h-14 max-w-lg grid-cols-4">
          <MobileTab href="/" label="Home" active={pathname === "/"} />
          <MobileTab
            href="/discover"
            label="Discover"
            active={
              pathname.startsWith("/discover") || pathname.startsWith("/token")
            }
          />
          <MobileTab
            href="/stake"
            label="Stake"
            active={pathname.startsWith("/stake")}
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

import type { ReactNode } from "react";
import Link from "next/link";
import { CopyCa } from "@/components/copy-ca";
import {
  BASIS_APP_TOKEN_PATH,
  BASIS_BASESCAN_URL,
  BASIS_DEXSCREENER_URL,
  BASIS_O1_URL,
  GITHUB_REPO_URL,
  TELEGRAM_URL,
  X_URL,
} from "@/lib/links";
import { BASIS_TOKEN_CA } from "@/lib/token";

const solutions = [
  { label: "Discover", href: "/discover" },
  { label: "Live pairs", href: "/#live" },
  { label: "Profile", href: "/profile" },
  { label: "Trade $BasisBrown", href: BASIS_APP_TOKEN_PATH },
];

const resources = [
  { label: "Guide", href: "/guide" },
  { label: "Litepaper (PDF)", href: "/docs/litepaper.pdf", external: true },
  { label: "Litepaper (MD)", href: "/docs/litepaper.md", external: true },
  { label: "Architecture", href: "/docs/architecture.md", external: true },
  { label: "Pitch deck", href: "/docs/pitch-deck.html", external: true },
];

const community = [
  { label: "o1 Launchpad", href: BASIS_O1_URL, external: true },
  { label: "DexScreener", href: BASIS_DEXSCREENER_URL, external: true },
  { label: "Basescan", href: BASIS_BASESCAN_URL, external: true },
  { label: "X / Twitter", href: X_URL, external: true },
  { label: "Telegram", href: TELEGRAM_URL, external: true },
  { label: "GitHub", href: GITHUB_REPO_URL, external: true },
];

function FooterLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: ReactNode;
}) {
  const className =
    "text-[15px] text-[var(--gray-60)] transition hover:text-white";
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.257 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.788.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** Abstract block wordmark letterforms for "basis". */
function BasisWordmark() {
  const block = "bg-[#3a3a3a]";
  return (
    <div
      className="basis-wordmark flex shrink-0 items-end gap-2 md:gap-2.5"
      aria-hidden
    >
      {/* b */}
      <div className="flex h-[72px] w-[44px] shrink-0 flex-col justify-end md:h-[96px] md:w-[56px]">
        <div className={`h-[36%] w-[44%] rounded-[6px] ${block}`} />
        <div className={`mt-1.5 h-[58%] w-full rounded-[6px] ${block}`} />
      </div>
      {/* a */}
      <div
        className={`h-[48px] w-[44px] shrink-0 rounded-[6px] md:h-[64px] md:w-[56px] ${block}`}
      />
      {/* s */}
      <div className="flex h-[48px] w-[44px] shrink-0 flex-col justify-between md:h-[64px] md:w-[56px]">
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-[68%] self-end rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
      </div>
      {/* i */}
      <div className="flex h-[48px] w-[28px] shrink-0 flex-col items-center gap-1.5 md:h-[64px] md:w-[36px]">
        <div className={`h-[10px] w-[10px] rounded-[3px] md:h-3 md:w-3 ${block}`} />
        <div className={`w-full flex-1 rounded-[6px] ${block}`} />
      </div>
      {/* s */}
      <div className="flex h-[48px] w-[44px] shrink-0 flex-col justify-between md:h-[64px] md:w-[56px]">
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-[68%] self-end rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
      </div>
    </div>
  );
}

const socials = [
  {
    label: "X",
    href: X_URL,
    icon: <XIcon className="h-[18px] w-[18px]" />,
  },
  {
    label: "Telegram",
    href: TELEGRAM_URL,
    icon: <TelegramIcon className="h-[18px] w-[18px]" />,
  },
  {
    label: "GitHub",
    href: GITHUB_REPO_URL,
    icon: <GithubIcon className="h-[18px] w-[18px]" />,
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-black">
      <div className="relative mx-auto max-w-[1600px] overflow-hidden px-4 pt-12 pb-8 sm:px-6 sm:pt-16 sm:pb-10 lg:px-8">
        <div
          className="pointer-events-none absolute right-4 bottom-28 hidden opacity-[0.35] xl:block"
          aria-hidden
        >
          <div className="origin-bottom-right scale-[0.85]">
            <BasisWordmark />
          </div>
        </div>

        <div className="relative grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 xl:gap-x-16">
          {/* Brand + status */}
          <div className="col-span-2 max-w-[280px] sm:col-span-3 lg:col-span-1">
            <Link href="/" className="mb-4 inline-flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logos/basis.svg"
                alt=""
                width={22}
                height={22}
                className="h-[22px] w-[22px] rounded-[6px]"
              />
              <span className="text-lg font-semibold tracking-tight text-white">
                basis
              </span>
            </Link>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
              <span className="live-dot h-2 w-2 rounded-full bg-[var(--base-blue-ui)]" />
              All Systems Operational
            </div>
            <p className="mb-4 text-sm leading-relaxed text-[var(--gray-60)]">
              Trade the basis on Base. $BasisBrown / NVDAc live on o1.
            </p>
            <div className="mb-5">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
                Token CA · Base
              </p>
              <CopyCa address={BASIS_TOKEN_CA} compact className="max-w-full" />
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                <a
                  href={BASIS_O1_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--base-blue-ui)] transition hover:underline"
                >
                  o1
                </a>
                <a
                  href={BASIS_DEXSCREENER_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--base-blue-ui)] transition hover:underline"
                >
                  DexScreener
                </a>
                <a
                  href={BASIS_BASESCAN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--base-blue-ui)] transition hover:underline"
                >
                  Basescan
                </a>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--gray-60)] transition hover:bg-white/[0.06] hover:text-white"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
              Product
            </h3>
            <ul className="flex flex-col gap-3.5">
              {solutions.map((l) => (
                <li key={l.label}>
                  <FooterLink href={l.href}>{l.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
              Resources
            </h3>
            <ul className="flex flex-col gap-3.5">
              {resources.map((l) => (
                <li key={l.label}>
                  <FooterLink href={l.href} external={l.external}>
                    {l.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Community — fills the right side */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
              Community
            </h3>
            <ul className="flex flex-col gap-3.5">
              {community.map((l) => (
                <li key={l.label}>
                  <FooterLink href={l.href} external={l.external}>
                    {l.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mt-10 border-t border-[var(--line)] pt-6 sm:mt-14 sm:pt-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--gray-60)]">
              <span>© {new Date().getFullYear()} basis</span>
              <span aria-hidden>·</span>
              <a
                href={X_URL}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-white"
              >
                X
              </a>
              <span aria-hidden>·</span>
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-white"
              >
                Telegram
              </a>
              <span aria-hidden>·</span>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-white"
              >
                GitHub
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--gray-40)]">
                CA
              </span>
              <CopyCa address={BASIS_TOKEN_CA} compact />
            </div>
          </div>
        </div>

        <p className="relative mt-6 max-w-2xl text-[11px] leading-relaxed text-[var(--gray-40)]">
          Coinbase tokenized stocks & stock-paired markets are for eligible
          non-U.S. users only. Not available to U.S. persons. Not financial
          advice.
        </p>
      </div>
    </footer>
  );
}

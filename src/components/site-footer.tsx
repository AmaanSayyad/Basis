import type { ReactNode } from "react";
import Link from "next/link";
import { CopyCa } from "@/components/copy-ca";
import {
  DEXSCREENER_BASE_URL,
  DISCORD_URL,
  GITHUB_REPO_URL,
  TELEGRAM_URL,
  TOKEN_CA,
  TOKEN_DEXSCREENER_URL,
  TOKEN_PAIR,
  TOKEN_PUMP_URL,
  TOKEN_SOLSCAN_URL,
  TOKEN_TICKER,
  X_URL,
} from "@/lib/links";

const solutions = [
  { label: "Discover", href: "/discover" },
  { label: "Live pairs", href: "/#live" },
  { label: "Stake", href: "/stake" },
  { label: "Profile", href: "/profile" },
];

const resources = [
  { label: "Guide", href: "/guide" },
  { label: "Litepaper (PDF)", href: "/docs/litepaper.pdf", external: true },
  { label: "Litepaper (MD)", href: "/docs/litepaper.md", external: true },
  { label: "Architecture", href: "/docs/architecture.md", external: true },
  { label: "Pitch deck", href: "/docs/pitch-deck.html", external: true },
];

const community = [
  { label: "pump.fun $BASISSOL", href: TOKEN_PUMP_URL, external: true },
  { label: "DexScreener pair", href: TOKEN_DEXSCREENER_URL, external: true },
  { label: "Solscan CA", href: TOKEN_SOLSCAN_URL, external: true },
  { label: "DexScreener Base", href: DEXSCREENER_BASE_URL, external: true },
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

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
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
      <div className="flex h-[72px] w-[44px] shrink-0 flex-col justify-end md:h-[96px] md:w-[56px]">
        <div className={`h-[36%] w-[44%] rounded-[6px] ${block}`} />
        <div className={`mt-1.5 h-[58%] w-full rounded-[6px] ${block}`} />
      </div>
      <div
        className={`h-[48px] w-[44px] shrink-0 rounded-[6px] md:h-[64px] md:w-[56px] ${block}`}
      />
      <div className="flex h-[48px] w-[44px] shrink-0 flex-col justify-between md:h-[64px] md:w-[56px]">
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-[68%] self-end rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
      </div>
      <div className="flex h-[48px] w-[28px] shrink-0 flex-col items-center gap-1.5 md:h-[64px] md:w-[36px]">
        <div className={`h-[10px] w-[10px] rounded-[3px] md:h-3 md:w-3 ${block}`} />
        <div className={`w-full flex-1 rounded-[6px] ${block}`} />
      </div>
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
    label: "Discord",
    href: DISCORD_URL,
    icon: <DiscordIcon className="h-[18px] w-[18px]" />,
  },
  {
    label: "GitHub",
    href: GITHUB_REPO_URL,
    icon: <GithubIcon className="h-[18px] w-[18px]" />,
  },
];

function TokenRow({ label, address }: { label: string; address: string }) {
  return <CopyCa address={address} compact layout="row" label={label} />;
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-black">
      <div className="relative mx-auto max-w-[1600px] overflow-hidden px-4 pt-10 pb-6 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8">
        <div
          className="pointer-events-none absolute right-6 bottom-24 hidden opacity-25 xl:block"
          aria-hidden
        >
          <div className="origin-bottom-right scale-75">
            <BasisWordmark />
          </div>
        </div>

        <div className="relative grid gap-8 lg:grid-cols-[minmax(300px,400px)_1fr] lg:items-start lg:gap-16">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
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
            <div className="mt-3 mb-3 flex items-center gap-2 text-sm text-[var(--fog)]">
              <span className="live-dot h-2 w-2 rounded-full bg-[var(--base-blue-ui)]" />
              All systems operational
            </div>
            <p className="mb-4 max-w-sm text-sm leading-relaxed text-[var(--gray-60)]">
              Trade the basis on Base stock pairs and Solana Jupiter tape.
              Wallet-native swaps.
            </p>

            <div className="rounded-2xl border border-[var(--line)] bg-white/[0.03] p-3 sm:p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
                  {TOKEN_TICKER}
                </p>
                <Link
                  href="/stake"
                  className="text-xs text-[var(--base-blue-ui)] transition hover:text-white"
                >
                  Stake
                </Link>
              </div>
              <div className="flex flex-col gap-2">
                <TokenRow label="CA" address={TOKEN_CA} />
                <TokenRow label="Pair" address={TOKEN_PAIR} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={TOKEN_PUMP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-9 items-center rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-white transition hover:border-[var(--line-strong)]"
                >
                  pump.fun
                </a>
                <a
                  href={TOKEN_DEXSCREENER_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-9 items-center rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--fog)] transition hover:border-[var(--line-strong)] hover:text-white"
                >
                  DexScreener
                </a>
                <a
                  href={TOKEN_SOLSCAN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-9 items-center rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--fog)] transition hover:border-[var(--line-strong)] hover:text-white"
                >
                  Solscan
                </a>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-[var(--gray-60)] transition hover:border-[var(--line)] hover:bg-white/[0.04] hover:text-white"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
                Product
              </h3>
              <ul className="flex flex-col gap-3">
                {solutions.map((l) => (
                  <li key={l.label}>
                    <FooterLink href={l.href}>{l.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
                Resources
              </h3>
              <ul className="flex flex-col gap-3">
                {resources.map((l) => (
                  <li key={l.label}>
                    <FooterLink href={l.href} external={l.external}>
                      {l.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
                Community
              </h3>
              <ul className="flex flex-col gap-3">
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
        </div>

        <div className="relative mt-10 flex flex-col gap-4 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-2xl text-[11px] leading-relaxed text-[var(--gray-40)]">
            Coinbase tokenized stocks and stock-paired markets are for eligible
            non-U.S. users only. Not available to U.S. persons. Not financial
            advice.
          </p>
          <p className="shrink-0 text-xs text-[var(--gray-60)]">
            © {new Date().getFullYear()} basis
          </p>
        </div>
      </div>
    </footer>
  );
}

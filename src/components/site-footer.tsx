import type { ReactNode } from "react";
import Link from "next/link";

const solutions = [
  { label: "Discover", href: "/discover" },
  { label: "Live pairs", href: "/#live" },
  { label: "Launch on o1", href: "https://launch.o1.exchange", external: true },
  { label: "Connect wallet", href: "/discover" },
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

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function FarcasterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.24 2.002H5.76A3.76 3.76 0 0 0 2 5.762v12.476a3.76 3.76 0 0 0 3.76 3.76h12.48a3.76 3.76 0 0 0 3.76-3.76V5.762a3.76 3.76 0 0 0-3.76-3.76zm-2.42 13.51h-1.66V9.38c0-.73-.23-1.24-.88-1.24-.71 0-1.07.53-1.07 1.41v2.94h1.66v2.99h-1.66v-.01H9.17v-2.98h1.66V9.24c0-1.83 1.04-2.88 2.54-2.88 1.4 0 2.45.9 2.45 2.73v6.44z" />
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

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

/** Abstract block wordmark — Discover-style letterforms for "basis". */
function BasisWordmark() {
  const block = "bg-[var(--gray-20)]";
  return (
    <div className="flex items-end gap-2 md:gap-2.5" aria-hidden>
      {/* b */}
      <div className="flex h-[4.5rem] w-11 flex-col justify-end md:h-24 md:w-14">
        <div className={`h-[36%] w-[44%] rounded-[6px] ${block}`} />
        <div className={`mt-1.5 h-[58%] w-full rounded-[6px] ${block}`} />
      </div>
      {/* a */}
      <div className={`h-12 w-11 rounded-[6px] md:h-16 md:w-14 ${block}`} />
      {/* s */}
      <div className="flex h-12 w-11 flex-col justify-between md:h-16 md:w-14">
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-[68%] self-end rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
      </div>
      {/* i */}
      <div className="flex h-12 w-7 flex-col items-center gap-1.5 md:h-16 md:w-9">
        <div className={`h-2.5 w-2.5 rounded-[3px] md:h-3 md:w-3 ${block}`} />
        <div className={`w-full flex-1 rounded-[6px] ${block}`} />
      </div>
      {/* s */}
      <div className="flex h-12 w-11 flex-col justify-between md:h-16 md:w-14">
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-[68%] self-end rounded-[5px] ${block}`} />
        <div className={`h-[28%] w-full rounded-[5px] ${block}`} />
      </div>
    </div>
  );
}

const socials = [
  { label: "X", href: "https://x.com/base", icon: <XIcon className="h-[18px] w-[18px]" /> },
  { label: "GitHub", href: "https://github.com/base", icon: <GithubIcon className="h-[18px] w-[18px]" /> },
  { label: "Discord", href: "https://discord.com/invite/buildonbase", icon: <DiscordIcon className="h-[18px] w-[18px]" /> },
  { label: "Farcaster", href: "https://warpcast.com/base", icon: <FarcasterIcon className="h-[18px] w-[18px]" /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/base-org", icon: <LinkedinIcon className="h-[18px] w-[18px]" /> },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-black">
      <div className="mx-auto max-w-[1600px] px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          {/* Brand + status */}
          <div className="max-w-sm shrink-0">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="base-square !h-3.5 !w-3.5" />
              <span className="text-lg font-semibold tracking-tight text-white">
                basis
              </span>
            </div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
              <span className="live-dot h-2 w-2 rounded-full bg-[var(--base-blue-ui)]" />
              All Systems Operational
            </div>
            <p className="mb-6 text-sm leading-relaxed text-[var(--gray-60)]">
              Trade the basis on Base.
            </p>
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

          {/* Product + wordmark */}
          <div className="flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between sm:gap-16 lg:gap-20 xl:gap-28">
            <div>
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gray-40)]">
                Product
              </h3>
              <ul className="flex flex-col gap-3.5">
                {solutions.map((l) => (
                  <li key={l.label}>
                    <FooterLink href={l.href} external={l.external}>
                      {l.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sm:pb-0.5">
              <BasisWordmark />
              <p className="sr-only">basis</p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-[var(--line)] pt-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--gray-60)]">
            <span>© {new Date().getFullYear()} basis</span>
            <span className="text-[var(--gray-20)]">·</span>
            <a
              href="/discover"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-white"
            >
              Terms
            </a>
            <span className="text-[var(--gray-20)]">·</span>
            <a
              href="https://www.coinbase.com/legal/privacy"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-white"
            >
              Privacy
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full border border-[var(--line)] bg-[var(--gray-0)] p-0.5 text-[11px]">
              <span className="rounded-full bg-[var(--gray-10)] px-3 py-1 font-medium text-white">
                Dark
              </span>
              <span className="px-3 py-1 text-[var(--gray-60)]">Base</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1.5 text-[11px] text-[var(--gray-60)]">
              <span className="base-square !h-2.5 !w-2.5" />
              English
            </div>
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-[11px] leading-relaxed text-[var(--gray-40)]">
          Coinbase tokenized stocks & stock-paired markets are for eligible
          non-U.S. users only. Not available to U.S. persons. Not financial
          advice.
        </p>
      </div>
    </footer>
  );
}

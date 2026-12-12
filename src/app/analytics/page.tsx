import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  getDuneEmbedUrl,
  getDuneDashboardUrl,
  getDuneEmbeds,
  getDuneBoards,
  toDuneEmbedUrl,
} from "@/lib/analytics";

export const metadata: Metadata = {
  title: "Analytics — basis",
  description: "Onchain volume, treasury, and product analytics for Basis.",
};

export default function AnalyticsPage() {
  const primaryDash = getDuneDashboardUrl();
  const primaryEmbed = getDuneEmbedUrl();
  const boards = getDuneBoards();
  const embeds = getDuneEmbeds();
  const kpi = embeds.filter((e) => !e.tall);
  const charts = embeds.filter((e) => e.tall);

  return (
    <div className="flex min-h-full flex-col bg-black text-white">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--base-blue-ui)]">
          Analytics
        </p>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Product &amp; onchain
        </h1>
        <p className="mb-8 max-w-2xl text-[var(--gray-60)]">
          Vercel + PostHog for product. Dune for Stocks Maxxing rails —{" "}
          <strong className="text-white">o1 Launchpad</strong>,{" "}
          <strong className="text-white">Coinbase B20 stocks</strong>, and{" "}
          <strong className="text-white">Kyber on Base</strong>. Source:{" "}
          <a
            href="https://github.com/AmaanSayyad/Basis"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--base-blue-ui)] hover:underline"
          >
            github.com/AmaanSayyad/Basis
          </a>
          .
        </p>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--line)] bg-white/[0.02] p-4">
            <h2 className="mb-1 text-sm font-semibold text-white">Vercel</h2>
            <p className="text-sm text-[var(--gray-60)]">
              Page views, Web Vitals, Speed Insights in the Vercel dashboard.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-white/[0.02] p-4">
            <h2 className="mb-1 text-sm font-semibold text-white">PostHog</h2>
            <p className="text-sm text-[var(--gray-60)]">
              Funnels, session replay (if enabled), trade / discover events.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-white/[0.02] p-4">
            <div className="mb-1 flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">Dune</h2>
              <span className="rounded-full border border-[rgba(61,255,154,0.35)] bg-[rgba(61,255,154,0.08)] px-2 py-0.5 font-mono text-[10px] tracking-wide text-[#3dff9a]">
                CONNECTED
              </span>
            </div>
            <p className="text-sm text-[var(--gray-60)]">
              Live embeds for o1 · B20 stocks · Kyber Base.
            </p>
          </div>
        </div>

        <h2 className="mb-3 text-lg font-semibold tracking-tight">Boards</h2>
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {boards.map((b) => (
            <a
              key={b.id}
              href={b.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-[var(--line)] bg-white/[0.02] p-4 transition hover:border-[rgba(60,138,255,0.45)] hover:bg-white/[0.04]"
            >
              <h3 className="mb-1 text-sm font-semibold text-white">{b.title}</h3>
              <p className="text-sm text-[var(--gray-60)]">{b.blurb}</p>
              <p className="mt-2 font-mono text-xs text-[var(--base-blue-ui)]">
                Open on Dune ↗
              </p>
            </a>
          ))}
        </div>

        <h2 className="mb-3 text-lg font-semibold tracking-tight">
          Live widgets
        </h2>
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {kpi.map((e) => (
            <div
              key={e.src}
              className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#0a0a0c]"
            >
              <div className="border-b border-[var(--line)] px-3 py-2 text-xs text-[var(--gray-60)]">
                {e.title}
              </div>
              <iframe
                title={e.title}
                src={e.src}
                className="h-[140px] w-full bg-black"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allow="clipboard-write"
              />
            </div>
          ))}
        </div>

        <div className="mb-8 grid gap-4 lg:grid-cols-3">
          {charts.map((e) => (
            <div
              key={e.src}
              className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#0a0a0c]"
            >
              <div className="border-b border-[var(--line)] px-3 py-2 text-xs text-[var(--gray-60)]">
                {e.title}
              </div>
              <iframe
                title={e.title}
                src={e.src}
                className="h-[320px] w-full bg-black"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allow="clipboard-write; fullscreen"
              />
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-black">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
            <span className="text-sm font-medium text-white">
              Primary dashboard · o1 Launchpad
            </span>
            <a
              href={primaryDash}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-[var(--base-blue-ui)] hover:underline"
            >
              Open on Dune
            </a>
          </div>
          <iframe
            title="o1 Launchpad Dune analytics"
            src={primaryEmbed}
            className="h-[min(75vh,800px)] w-full bg-black"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allow="clipboard-write; fullscreen"
          />
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-[var(--line)] bg-black">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
            <span className="text-sm font-medium text-white">
              Coinbase B20 tokenized stocks on Base
            </span>
            <a
              href="https://dune.com/ebisu_finance/coinbase-b20-tokenized-stocks-on-base"
              target="_blank"
              rel="noreferrer"
              className="text-sm text-[var(--base-blue-ui)] hover:underline"
            >
              Open on Dune
            </a>
          </div>
          <iframe
            title="Coinbase B20 stocks Dune"
            src={toDuneEmbedUrl(
              "https://dune.com/ebisu_finance/coinbase-b20-tokenized-stocks-on-base",
            )}
            className="h-[min(70vh,720px)] w-full bg-black"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allow="clipboard-write; fullscreen"
          />
        </div>

        <p className="mt-4 text-xs text-[var(--gray-40)]">
          Override primary board with{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">
            NEXT_PUBLIC_DUNE_DASHBOARD_URL
          </code>{" "}
          when you publish a Basis-specific treasury / campaign board.
        </p>

        <p className="mt-8 text-sm text-[var(--gray-60)]">
          <Link
            href="/discover"
            className="text-[var(--base-blue-ui)] hover:underline"
          >
            ← Back to Discover
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

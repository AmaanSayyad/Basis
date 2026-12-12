import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DuneEmbed } from "@/components/dune-embed";
import {
  getDuneDashboardUrl,
  getDuneEmbeds,
  getDuneBoards,
} from "@/lib/analytics";

export const metadata: Metadata = {
  title: "Analytics — basis",
  description: "Onchain volume, treasury, and product analytics for Basis.",
};

export default function AnalyticsPage() {
  const primaryDash = getDuneDashboardUrl();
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
          <strong className="text-white">Kyber on Base</strong>. Live charts open
          on Dune (embeds are often blocked by Cloudflare). Source:{" "}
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
                LINKED
              </span>
            </div>
            <p className="text-sm text-[var(--gray-60)]">
              o1 · B20 · Kyber boards — open live on Dune.
            </p>
          </div>
        </div>

        <h2 className="mb-3 text-lg font-semibold tracking-tight">
          Primary boards
        </h2>
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {boards.map((b) => (
            <a
              key={b.id}
              href={b.url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-[var(--line)] bg-white/[0.02] p-5 transition hover:border-[rgba(60,138,255,0.45)] hover:bg-white/[0.04]"
            >
              <h3 className="mb-1 text-sm font-semibold text-white">{b.title}</h3>
              <p className="text-sm text-[var(--gray-60)]">{b.blurb}</p>
              <p className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-[var(--base-blue-ui)] group-hover:underline">
                Open on Dune
                <ExternalLink size={11} />
              </p>
            </a>
          ))}
        </div>

        <div className="mb-8 overflow-hidden rounded-2xl border border-[var(--line)] bg-gradient-to-br from-[rgba(0,82,255,0.18)] via-transparent to-transparent p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--base-cerulean)]">
            Featured
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            o1 Launchpad analytics
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[var(--fog)]">
            Full launchpad board — volume, fees, stock-paired leaders. Dune no
            longer reliably iframes whole dashboards, so we deep-link instead of
            showing a blank white error panel.
          </p>
          <a
            href={primaryDash}
            target="_blank"
            rel="noreferrer"
            className="btn-signal mt-5 inline-flex px-5 py-2.5 text-sm"
          >
            Open o1 board on Dune
            <ExternalLink size={14} />
          </a>
        </div>

        <h2 className="mb-2 text-lg font-semibold tracking-tight">
          Kyber &amp; B20 widgets
        </h2>
        <p className="mb-4 max-w-2xl text-sm text-[var(--steel)]">
          Each card opens the live query on Dune. In-page iframes are optional —
          Dune often returns Cloudflare / 403 inside third-party frames (the
          white “didn&apos;t load properly” screen you saw).
        </p>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {kpi.map((e) => (
            <DuneEmbed
              key={e.title}
              title={e.title}
              href={e.href}
              src={e.src ?? e.href}
              height={160}
              linkOnly
            />
          ))}
        </div>

        <div className="mb-8 grid gap-4 lg:grid-cols-3">
          {charts.map((e) => (
            <DuneEmbed
              key={e.title}
              title={e.title}
              href={e.href}
              src={e.src ?? e.href}
              height={280}
              linkOnly
            />
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-black">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
            <span className="text-sm font-medium text-white">
              Coinbase B20 tokenized stocks on Base
            </span>
            <a
              href="https://dune.com/ebisu_finance/coinbase-b20-tokenized-stocks-on-base"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-[var(--base-blue-ui)] hover:underline"
            >
              Open on Dune
              <ExternalLink size={12} />
            </a>
          </div>
          <DuneEmbed
            title="Coinbase B20 · full board"
            href="https://dune.com/ebisu_finance/coinbase-b20-tokenized-stocks-on-base"
            src="https://dune.com/ebisu_finance/coinbase-b20-tokenized-stocks-on-base?embed=true"
            height={220}
            linkOnly
            className="rounded-none border-0"
          />
        </div>

        <p className="mt-4 text-xs text-[var(--gray-40)]">
          Override primary board with{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">
            NEXT_PUBLIC_DUNE_DASHBOARD_URL
          </code>
          . Native Dune API metrics need a{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">
            DUNE_API_KEY
          </code>{" "}
          (paid query credits).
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

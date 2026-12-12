import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getDuneEmbedUrl, getDuneDashboardUrl } from "@/lib/analytics";

export const metadata: Metadata = {
  title: "Analytics — basis",
  description: "Onchain volume, treasury, and product analytics for Basis.",
};

export default function AnalyticsPage() {
  const embed = getDuneEmbedUrl();
  const dash = getDuneDashboardUrl();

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
          Vercel Web Analytics + Speed Insights and PostHog run in the app.
          Onchain volume, fee take, and treasury flows live on Dune. Source:{" "}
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
            <h2 className="mb-1 text-sm font-semibold text-white">Dune</h2>
            <p className="text-sm text-[var(--gray-60)]">
              Base chain volume, 1% treasury inflows, pair activity.
            </p>
          </div>
        </div>

        {embed ? (
          <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-black">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <span className="text-sm font-medium text-white">Dune dashboard</span>
              {dash ? (
                <a
                  href={dash}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[var(--base-blue-ui)] hover:underline"
                >
                  Open on Dune
                </a>
              ) : null}
            </div>
            <iframe
              title="Basis Dune analytics"
              src={embed}
              className="h-[min(70vh,720px)] w-full bg-black"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allow="clipboard-write; fullscreen"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center">
            <h2 className="mb-2 text-lg font-semibold">Connect a Dune dashboard</h2>
            <p className="mx-auto mb-4 max-w-lg text-sm text-[var(--gray-60)]">
              Create a dashboard on{" "}
              <a
                href="https://dune.com"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--base-blue-ui)] hover:underline"
              >
                dune.com
              </a>{" "}
              for Basis volume / treasury (filter Base, your treasury + routers),
              then set{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">
                NEXT_PUBLIC_DUNE_DASHBOARD_URL
              </code>{" "}
              to the public dashboard URL.
            </p>
            <p className="text-xs text-[var(--gray-40)]">
              Suggested queries: swaps via Kyber router, transfers to{" "}
              <code className="font-mono">NEXT_PUBLIC_TREASURY_ADDRESS</code>, daily
              notional.
            </p>
          </div>
        )}

        <p className="mt-8 text-sm text-[var(--gray-60)]">
          <Link href="/discover" className="text-[var(--base-blue-ui)] hover:underline">
            ← Back to Discover
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

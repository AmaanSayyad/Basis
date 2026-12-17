"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useGuide } from "@/components/guide-tour";
import { GUIDE_STEPS } from "@/lib/guide";

export default function GuidePage() {
  const { openGuide } = useGuide();

  return (
    <div className="flex min-h-full flex-col bg-black text-white">
      <SiteHeader solid />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--base-blue-ui)]">
          Guide
        </p>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          How to use Basis
        </h1>
        <p className="mb-6 max-w-2xl text-[var(--gray-60)]">
          Stock-pair terminal on Base - discover launches quoted in Coinbase
          tokenized equities, read the basis, respect the session, confirm in
          wallet.
        </p>
        <button
          type="button"
          onClick={() => openGuide(0)}
          className="mb-10 rounded-full bg-[var(--base-blue-ui)] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          Start interactive tour
        </button>

        <ol className="flex flex-col gap-6">
          {GUIDE_STEPS.map((step, i) => (
            <li
              key={step.id}
              className="rounded-2xl border border-[var(--line)] bg-white/[0.02] p-5"
            >
              <div className="mb-2 flex items-center gap-3">
                <span className="font-mono text-xs text-[var(--base-blue-ui)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="text-lg font-semibold tracking-tight">
                  {step.title}
                </h2>
              </div>
              <p className="text-[15px] leading-relaxed text-[var(--fog)]">
                {step.body}
              </p>
              {step.hint ? (
                <p className="mt-2 font-mono text-xs text-[var(--steel)]">
                  {step.hint}
                </p>
              ) : null}
              {step.route ? (
                <Link
                  href={step.route}
                  className="mt-3 inline-flex text-sm text-[var(--base-blue-ui)] hover:underline"
                >
                  Open {step.route === "/" ? "Home" : step.route} →
                </Link>
              ) : null}
            </li>
          ))}
        </ol>

        <p className="mt-10 text-xs leading-relaxed text-[var(--gray-40)]">
          Coinbase tokenized stocks &amp; stock-paired markets are for eligible
          non-U.S. users only. Not available to U.S. persons. Not financial
          advice.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ExternalLink, BarChart3, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  /** Visualization embed URL (`dune.com/embeds/...`) or dashboard with `embed=true`. */
  src: string;
  /** Canonical board/query page for fallback + “Open on Dune”. */
  href: string;
  height?: number | string;
  className?: string;
  /** Skip iframe and only show the link card (dashboards often break in iframes). */
  linkOnly?: boolean;
};

/**
 * Dune iframes frequently 403 / Cloudflare-challenge inside third-party frames.
 * This wrapper always shows a usable card, and only keeps the iframe if it loads.
 */
export function DuneEmbed({
  title,
  src,
  href,
  height = 320,
  className,
  linkOnly = false,
}: Props) {
  const [mode, setMode] = useState<"loading" | "live" | "fallback">(
    linkOnly ? "fallback" : "loading",
  );
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (linkOnly) return;
    setMode("loading");
    const t = window.setTimeout(() => {
      setMode((m) => (m === "live" ? m : "fallback"));
    }, 8000);
    return () => window.clearTimeout(t);
  }, [src, nonce, linkOnly]);

  const h = typeof height === "number" ? `${height}px` : height;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[var(--line)] bg-[#0a0a0c]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-3 py-2">
        <span className="truncate text-xs text-[var(--fog)]">{title}</span>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[var(--base-blue-ui)] hover:underline"
        >
          Open on Dune
          <ExternalLink size={11} />
        </a>
      </div>

      {mode === "fallback" || linkOnly ? (
        <div
          className="flex flex-col items-center justify-center gap-3 px-4 py-8 text-center"
          style={{ minHeight: h }}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-white/[0.03]">
            <BarChart3 size={18} className="text-[var(--base-cerulean)]" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">{title}</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--steel)]">
              Dune blocks or rate-limits many iframes (Cloudflare / expired
              query). Open the live board instead — data stays current there.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="btn-signal px-4 py-2 text-xs"
            >
              View on Dune
              <ExternalLink size={12} />
            </a>
            {!linkOnly ? (
              <button
                type="button"
                onClick={() => {
                  setNonce((n) => n + 1);
                  setMode("loading");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-2 text-xs text-[var(--fog)] transition hover:text-white"
              >
                <RefreshCw size={12} />
                Retry embed
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="relative" style={{ height: h }}>
          {mode === "loading" ? (
            <div className="absolute inset-0 z-[1] flex items-center justify-center bg-black/80 text-xs text-[var(--steel)]">
              Loading Dune embed…
            </div>
          ) : null}
          <iframe
            key={`${src}-${nonce}`}
            title={title}
            src={src}
            className="h-full w-full bg-black"
            loading="eager"
            referrerPolicy="no-referrer-when-downgrade"
            allow="clipboard-write; fullscreen"
            onLoad={() => {
              // Dune often paints an error shell that still fires onLoad.
              // Give the frame a moment, then assume live; user can retry/fallback.
              window.setTimeout(() => {
                setMode((m) => (m === "fallback" ? m : "live"));
              }, 1200);
            }}
            onError={() => setMode("fallback")}
          />
          {mode === "live" ? (
            <button
              type="button"
              onClick={() => setMode("fallback")}
              className="absolute right-2 bottom-2 z-[1] rounded-md border border-[var(--line)] bg-black/80 px-2 py-1 text-[10px] text-[var(--fog)] hover:text-white"
            >
              Embed broken? Use link
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

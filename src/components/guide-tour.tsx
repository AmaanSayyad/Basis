"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  GUIDE_STEPS,
  GUIDE_STORAGE_KEY,
  guideSelector,
  type GuideStep,
} from "@/lib/guide";
import { cn } from "@/lib/utils";

type Rect = { top: number; left: number; width: number; height: number };

type GuideContextValue = {
  open: boolean;
  step: number;
  openGuide: (at?: number) => void;
  closeGuide: (opts?: { seen?: boolean }) => void;
  next: () => void;
  back: () => void;
  goToStep: (i: number) => void;
};

const GuideContext = createContext<GuideContextValue | null>(null);
const PAD = 10;
const CARD_W = 320;

export function useGuide() {
  const ctx = useContext(GuideContext);
  if (!ctx) throw new Error("useGuide must be used within GuideProvider");
  return ctx;
}

export function GuideProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const closeGuide = useCallback((opts?: { seen?: boolean }) => {
    setOpen(false);
    if (opts?.seen !== false && typeof window !== "undefined") {
      try {
        localStorage.setItem(GUIDE_STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
    }
  }, []);

  const navigateForStep = useCallback(
    (i: number) => {
      const route = GUIDE_STEPS[i]?.route;
      if (!route) return;
      if (pathnameRef.current !== route) {
        router.push(route);
      }
    },
    [router],
  );

  const openGuide = useCallback(
    (at = 0) => {
      const i = Math.max(0, Math.min(at, GUIDE_STEPS.length - 1));
      setStep(i);
      setOpen(true);
      navigateForStep(i);
    },
    [navigateForStep],
  );

  const goToStep = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(i, GUIDE_STEPS.length - 1));
      setStep(clamped);
      navigateForStep(clamped);
    },
    [navigateForStep],
  );

  const next = useCallback(() => {
    setStep((s) => {
      if (s >= GUIDE_STEPS.length - 1) {
        queueMicrotask(() => closeGuide({ seen: true }));
        return s;
      }
      const n = s + 1;
      queueMicrotask(() => navigateForStep(n));
      return n;
    });
  }, [closeGuide, navigateForStep]);

  const back = useCallback(() => {
    setStep((s) => {
      const n = Math.max(0, s - 1);
      queueMicrotask(() => navigateForStep(n));
      return n;
    });
  }, [navigateForStep]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (!localStorage.getItem(GUIDE_STORAGE_KEY)) {
        const t = window.setTimeout(() => openGuide(0), 800);
        return () => window.clearTimeout(t);
      }
    } catch {
      /* ignore */
    }
  }, [openGuide]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeGuide({ seen: true });
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeGuide, next, back]);

  const value = useMemo(
    () => ({ open, step, openGuide, closeGuide, next, back, goToStep }),
    [open, step, openGuide, closeGuide, next, back, goToStep],
  );

  return (
    <GuideContext.Provider value={value}>
      {children}
      {open ? <GuideSpotlight /> : null}
    </GuideContext.Provider>
  );
}

function pickVisible(selector: string): HTMLElement | null {
  const nodes = [...document.querySelectorAll(selector)] as HTMLElement[];
  for (const el of nodes) {
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") continue;
    if (Number(style.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width >= 4 && r.height >= 4) return el;
  }
  return null;
}

function measureTarget(selector: string): Rect | null {
  const el = pickVisible(selector);
  if (!el) return null;
  el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  return {
    top: r.top - PAD,
    left: r.left - PAD,
    width: r.width + PAD * 2,
    height: r.height + PAD * 2,
  };
}

function waitForTarget(selector: string, tries = 40): Promise<Rect | null> {
  return new Promise((resolve) => {
    let n = 0;
    const tick = () => {
      const rect = measureTarget(selector);
      if (rect) {
        window.setTimeout(() => resolve(measureTarget(selector) ?? rect), 320);
        return;
      }
      n += 1;
      if (n >= tries) {
        resolve(null);
        return;
      }
      window.setTimeout(tick, 100);
    };
    tick();
  });
}

function placeCard(
  rect: Rect | null,
  placement: GuideStep["placement"],
): { top: number; left: number; arrow: "top" | "bottom" | "left" | "right" } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardH = 240;
  const gap = 16;

  if (!rect) {
    return {
      top: Math.max(24, (vh - cardH) / 2),
      left: Math.max(16, (vw - CARD_W) / 2),
      arrow: "top",
    };
  }

  const prefer = placement ?? "auto";
  const space = {
    top: rect.top,
    bottom: vh - (rect.top + rect.height),
    left: rect.left,
    right: vw - (rect.left + rect.width),
  };

  const sides: Array<"top" | "bottom" | "left" | "right"> = [
    "bottom",
    "top",
    "right",
    "left",
  ];
  const side: "top" | "bottom" | "left" | "right" =
    prefer === "auto"
      ? [...sides].sort((a, b) => space[b] - space[a])[0]
      : prefer;

  let top = 0;
  let left = 0;

  if (side === "bottom") {
    top = rect.top + rect.height + gap;
    left = rect.left + rect.width / 2 - CARD_W / 2;
  } else if (side === "top") {
    top = rect.top - cardH - gap;
    left = rect.left + rect.width / 2 - CARD_W / 2;
  } else if (side === "right") {
    top = rect.top + rect.height / 2 - cardH / 2;
    left = rect.left + rect.width + gap;
  } else {
    top = rect.top + rect.height / 2 - cardH / 2;
    left = rect.left - CARD_W - gap;
  }

  left = Math.min(Math.max(12, left), vw - CARD_W - 12);
  top = Math.min(Math.max(12, top), vh - cardH - 12);

  return { top, left, arrow: side };
}

function GuideSpotlight() {
  const { step, next, back, closeGuide, goToStep } = useGuide();
  const pathname = usePathname();
  const current = GUIDE_STEPS[step];
  const last = step === GUIDE_STEPS.length - 1;
  const first = step === 0;

  const [rect, setRect] = useState<Rect | null>(null);
  const [card, setCard] = useState<{
    top: number;
    left: number;
    arrow: "top" | "bottom" | "left" | "right";
  }>({ top: 80, left: 24, arrow: "top" });
  const [ready, setReady] = useState(false);
  const [routeReady, setRouteReady] = useState(false);

  // Gate spotlight until the required route is active
  useEffect(() => {
    const needed = current.route;
    if (!needed || pathname === needed) {
      setRouteReady(true);
      return;
    }
    setRouteReady(false);
    setReady(false);
  }, [current.route, pathname]);

  useEffect(() => {
    if (!routeReady) return;

    let cancelled = false;
    setReady(false);

    const run = async () => {
      // Let the new page paint
      await new Promise((r) => setTimeout(r, 120));
      if (cancelled) return;

      const sel = guideSelector(current.target);
      const measured = await waitForTarget(sel);
      if (cancelled) return;

      setRect(measured);
      setCard(placeCard(measured, current.placement));
      setReady(true);
    };

    void run();

    const onResize = () => {
      const measured = measureTarget(guideSelector(current.target));
      setRect(measured);
      setCard(placeCard(measured, current.placement));
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [step, current, routeReady]);

  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;

  const hole = rect ?? {
    top: Math.max(80, vh / 2 - 48),
    left: Math.max(24, vw / 2 - 100),
    width: 200,
    height: 96,
  };

  const rx = Math.min(16, hole.width / 4, hole.height / 4);

  return (
    <div
      className="fixed inset-0 z-[100]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
    >
      {/* Dim + cutout via SVG mask */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        width={vw}
        height={vh}
        aria-hidden
      >
        <defs>
          <mask id="guide-cutout">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            <rect
              x={hole.left}
              y={hole.top}
              width={hole.width}
              height={hole.height}
              rx={rx}
              ry={rx}
              fill="black"
            />
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0,0,0,0.72)"
          mask="url(#guide-cutout)"
          className={cn(
            "transition-opacity duration-200",
            ready ? "opacity-100" : "opacity-70",
          )}
        />
      </svg>

      {/* Click-catcher outside the hole */}
      <button
        type="button"
        aria-label="Skip guide"
        className="absolute inset-0 z-[1] cursor-default"
        style={{
          clipPath: `polygon(
            0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%,
            ${hole.left}px ${hole.top}px,
            ${hole.left}px ${hole.top + hole.height}px,
            ${hole.left + hole.width}px ${hole.top + hole.height}px,
            ${hole.left + hole.width}px ${hole.top}px,
            ${hole.left}px ${hole.top}px
          )`,
        }}
        onClick={() => closeGuide({ seen: true })}
      />

      {/* Highlight ring */}
      <div
        className={cn(
          "pointer-events-none absolute z-[2] transition-all duration-300",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={{
          top: hole.top,
          left: hole.left,
          width: hole.width,
          height: hole.height,
          borderRadius: rx,
          border: "2px solid #3c8aff",
          boxShadow:
            "0 0 0 2px rgba(0,82,255,0.9), 0 0 32px 6px rgba(0,82,255,0.45)",
        }}
      />

      {/* Tooltip — OpenGap-style light card, explicit colors (no zinc dependency) */}
      <div
        data-tour-card="true"
        className={cn(
          "guide-panel absolute z-[3] w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)] transition-opacity duration-200",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={{
          top: card.top,
          left: card.left,
          background: "#f4f4f5",
          color: "#111111",
          border: "1px solid rgba(0,0,0,0.08)",
        }}
      >
        <span
          aria-hidden
          className="absolute size-2.5 rotate-45"
          style={{
            background: "#f4f4f5",
            ...(card.arrow === "bottom"
              ? { top: -5, left: 28 }
              : card.arrow === "top"
                ? { bottom: -5, left: 28 }
                : card.arrow === "right"
                  ? { top: 28, left: -5 }
                  : { top: 28, right: -5 }),
          }}
        />

        <div className="flex items-center gap-1.5">
          {GUIDE_STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Step ${i + 1}`}
              onClick={() => goToStep(i)}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === step ? 20 : 6,
                background: i === step ? "#0052ff" : "rgba(17,17,17,0.28)",
              }}
            />
          ))}
          <span
            className="ml-auto text-[11px] font-medium tabular-nums"
            style={{ color: "#666666" }}
          >
            {step + 1}/{GUIDE_STEPS.length}
          </span>
        </div>

        <h2
          id="guide-title"
          className="mt-3 text-lg font-semibold tracking-tight"
          style={{ color: "#111111" }}
        >
          {current.title}
        </h2>
        <p className="mt-1.5 text-sm leading-5" style={{ color: "#3f3f46" }}>
          {current.body}
        </p>
        <p className="mt-2 text-xs" style={{ color: "#71717a" }}>
          {current.hint ?? "Scroll to see more."}
        </p>

        {!routeReady ? (
          <p className="mt-2 text-xs font-medium" style={{ color: "#0052ff" }}>
            Opening {current.route}…
          </p>
        ) : null}

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => closeGuide({ seen: true })}
            className="text-sm transition hover:opacity-80"
            style={{ color: "#71717a" }}
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {!first ? (
              <button
                type="button"
                onClick={back}
                className="h-8 rounded-lg px-3 text-[0.8rem] font-medium transition hover:opacity-90"
                style={{ color: "#27272a", background: "rgba(0,0,0,0.06)" }}
              >
                Back
              </button>
            ) : null}
            <button
              type="button"
              onClick={next}
              className="h-8 rounded-lg px-3.5 text-[0.8rem] font-semibold text-white transition hover:opacity-90"
              style={{ background: "#0052ff" }}
            >
              {last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GuideButton({ className }: { className?: string }) {
  const { openGuide } = useGuide();
  return (
    <button
      type="button"
      onClick={() => openGuide(0)}
      className={cn(
        "rounded-full border border-[var(--line)] bg-white/[0.03] px-3 py-1.5 text-sm text-[var(--fog)] transition hover:border-[rgba(60,138,255,0.45)] hover:text-white",
        className,
      )}
    >
      Guide
    </button>
  );
}

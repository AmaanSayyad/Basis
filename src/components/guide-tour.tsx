"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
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
};

const GuideContext = createContext<GuideContextValue | null>(null);
const PAD = 8;
const CARD_W = 300;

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

  const openGuide = useCallback(
    (at = 0) => {
      const i = Math.max(0, Math.min(at, GUIDE_STEPS.length - 1));
      setStep(i);
      setOpen(true);
      const route = GUIDE_STEPS[i]?.route;
      if (route && pathname !== route) {
        router.push(route);
      }
    },
    [pathname, router],
  );

  const goToStep = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(i, GUIDE_STEPS.length - 1));
      setStep(clamped);
      const route = GUIDE_STEPS[clamped]?.route;
      if (route && pathname !== route) {
        router.push(route);
      }
    },
    [pathname, router],
  );

  const next = useCallback(() => {
    setStep((s) => {
      if (s >= GUIDE_STEPS.length - 1) {
        closeGuide({ seen: true });
        return s;
      }
      const n = s + 1;
      const route = GUIDE_STEPS[n]?.route;
      if (route && pathname !== route) {
        router.push(route);
      }
      return n;
    });
  }, [closeGuide, pathname, router]);

  const back = useCallback(() => {
    setStep((s) => {
      const n = Math.max(0, s - 1);
      const route = GUIDE_STEPS[n]?.route;
      if (route && pathname !== route) {
        router.push(route);
      }
      return n;
    });
  }, [pathname, router]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (!localStorage.getItem(GUIDE_STORAGE_KEY)) {
        const t = window.setTimeout(() => openGuide(0), 700);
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
    () => ({ open, step, openGuide, closeGuide, next, back }),
    [open, step, openGuide, closeGuide, next, back],
  );

  return (
    <GuideContext.Provider value={value}>
      {children}
      {open ? <GuideSpotlight goToStep={goToStep} /> : null}
    </GuideContext.Provider>
  );
}

function pickVisible(selector: string): HTMLElement | null {
  const nodes = [
    ...document.querySelectorAll(selector),
  ] as HTMLElement[];
  for (const el of nodes) {
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width >= 2 && r.height >= 2) return el;
  }
  return nodes[0] ?? null;
}

function measureTarget(selector: string): Rect | null {
  const el = pickVisible(selector);
  if (!el) return null;
  el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
  const r = el.getBoundingClientRect();
  if (r.width < 2 && r.height < 2) return null;
  return {
    top: r.top - PAD,
    left: r.left - PAD,
    width: r.width + PAD * 2,
    height: r.height + PAD * 2,
  };
}

function waitForTarget(selector: string, tries = 24): Promise<Rect | null> {
  return new Promise((resolve) => {
    let n = 0;
    const tick = () => {
      const rect = measureTarget(selector);
      if (rect) {
        // remasure after scroll settles
        window.setTimeout(() => resolve(measureTarget(selector) ?? rect), 280);
        return;
      }
      n += 1;
      if (n >= tries) {
        resolve(null);
        return;
      }
      window.setTimeout(tick, 120);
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
  const cardH = 220;
  const gap = 14;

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
  let side: "top" | "bottom" | "left" | "right" =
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

  left = Math.min(Math.max(16, left), vw - CARD_W - 16);
  top = Math.min(Math.max(16, top), vh - cardH - 16);

  return { top, left, arrow: side };
}

function GuideSpotlight({
  goToStep,
}: {
  goToStep: (i: number) => void;
}) {
  const { step, next, back, closeGuide } = useGuide();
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

  useLayoutEffect(() => {
    let cancelled = false;
    setReady(false);

    const run = async () => {
      // Wait for route match if needed
      const needed = current.route;
      if (needed && pathname !== needed) {
        // router.push already fired; wait briefly for navigation
        await new Promise((r) => setTimeout(r, 150));
      }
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
  }, [step, current, pathname]);

  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;

  const hole = rect ?? {
    top: vh / 2 - 40,
    left: vw / 2 - 80,
    width: 160,
    height: 80,
  };

  return (
    <div
      className="fixed inset-0 z-[60]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
    >
      {/* Cutout pads — OpenGap style */}
      <button
        type="button"
        aria-label="Skip guide"
        className="absolute left-0 right-0 top-0 bg-black/60"
        style={{ height: Math.max(0, hole.top) }}
        onClick={() => closeGuide({ seen: true })}
      />
      <button
        type="button"
        aria-label="Skip guide"
        className="absolute left-0 bg-black/60"
        style={{
          top: hole.top,
          width: Math.max(0, hole.left),
          height: hole.height,
        }}
        onClick={() => closeGuide({ seen: true })}
      />
      <button
        type="button"
        aria-label="Skip guide"
        className="absolute right-0 bg-black/60"
        style={{
          top: hole.top,
          left: hole.left + hole.width,
          height: hole.height,
        }}
        onClick={() => closeGuide({ seen: true })}
      />
      <button
        type="button"
        aria-label="Skip guide"
        className="absolute bottom-0 left-0 right-0 bg-black/60"
        style={{ top: hole.top + hole.height }}
        onClick={() => closeGuide({ seen: true })}
      />

      {/* Highlight ring */}
      <div
        className={cn(
          "pointer-events-none absolute z-10 rounded-2xl ring-2 ring-[var(--base-blue-ui)] transition-all duration-300",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={{
          top: hole.top,
          left: hole.left,
          width: hole.width,
          height: hole.height,
          boxShadow:
            "0 0 0 2px rgba(0,82,255,0.85), 0 0 28px 4px rgba(0,82,255,0.35)",
        }}
      />

      {/* Tooltip card */}
      <div
        data-tour-card="true"
        className={cn(
          "absolute z-20 w-[min(18.75rem,calc(100vw-2rem))] rounded-2xl border border-white/10",
          "bg-zinc-200 p-4 text-zinc-900 shadow-[0_16px_40px_rgb(0_0_0/0.45)]",
          "guide-panel transition-opacity duration-200",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={{ top: card.top, left: card.left }}
      >
        <span
          className={cn(
            "absolute size-2.5 rotate-45 bg-zinc-200",
            card.arrow === "bottom" && "-top-1 left-8",
            card.arrow === "top" && "-bottom-1 left-8",
            card.arrow === "right" && "top-8 -left-1",
            card.arrow === "left" && "top-8 -right-1",
          )}
        />

        <div className="flex items-center gap-1.5">
          {GUIDE_STEPS.map((_, i) => (
            <button
              key={GUIDE_STEPS[i].id}
              type="button"
              aria-label={`Step ${i + 1}`}
              onClick={() => goToStep(i)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === step ? "w-5 bg-zinc-800" : "w-1.5 bg-zinc-500/50",
              )}
            />
          ))}
        </div>

        <h2
          id="guide-title"
          className="mt-3 text-lg font-semibold tracking-tight text-zinc-900"
        >
          {current.title}
        </h2>
        <p className="mt-1.5 text-sm leading-5 text-zinc-700">{current.body}</p>
        {current.hint ? (
          <p className="mt-2 text-xs text-zinc-500">{current.hint}</p>
        ) : (
          <p className="mt-2 text-xs text-zinc-500">Scroll to see more.</p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => closeGuide({ seen: true })}
            className="text-sm text-zinc-500 transition hover:text-zinc-800"
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {!first ? (
              <button
                type="button"
                onClick={back}
                className="h-7 rounded-lg px-2.5 text-[0.8rem] font-medium text-zinc-700 transition hover:bg-zinc-300/80"
              >
                Back
              </button>
            ) : null}
            <button
              type="button"
              onClick={next}
              className="h-7 rounded-lg bg-zinc-900 px-3 text-[0.8rem] font-semibold text-white transition hover:bg-zinc-800"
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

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
const CARD_W_DESKTOP = 320;
const MOBILE_BP = 640;

function cardWidth(): number {
  if (typeof window === "undefined") return CARD_W_DESKTOP;
  const vw = window.innerWidth;
  if (vw < MOBILE_BP) return Math.min(vw - 24, 360);
  return CARD_W_DESKTOP;
}

function cardHeightEstimate(): number {
  if (typeof window === "undefined") return 220;
  return window.innerWidth < MOBILE_BP ? 176 : 240;
}

function mobileNavOffset(): number {
  if (typeof window === "undefined") return 24;
  // Bottom tab bar (3.5rem) + safe area + gap
  if (window.innerWidth < MOBILE_BP) {
    return 56 + 12 + (Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        "env(safe-area-inset-bottom)",
      ),
    ) || 0);
  }
  return 24;
}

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
      if (route && pathnameRef.current !== route) {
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
        const t = window.setTimeout(() => openGuide(0), 900);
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
      if (e.key === "ArrowRight" || e.key === "Enter") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeGuide, next, back]);

  // Lock body scroll while guide is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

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

function readRect(el: HTMLElement): Rect {
  const r = el.getBoundingClientRect();
  return {
    top: r.top - PAD,
    left: r.left - PAD,
    width: Math.max(r.width + PAD * 2, 40),
    height: Math.max(r.height + PAD * 2, 40),
  };
}

function placeCard(
  rect: Rect | null,
  placement: GuideStep["placement"],
): { top: number; left: number; mobileDock: boolean } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = cardWidth();
  const cardH = cardHeightEstimate();
  const gap = 12;
  const bottomPad = mobileNavOffset();

  // Mobile: compact bottom sheet so the spotlight stays visible
  if (vw < MOBILE_BP) {
    return {
      top: Math.max(12, vh - cardH - bottomPad),
      left: Math.max(12, (vw - cardW) / 2),
      mobileDock: true,
    };
  }

  if (!rect) {
    return {
      top: Math.max(24, Math.min(vh - cardH - 24, vh * 0.28)),
      left: Math.max(12, (vw - cardW) / 2),
      mobileDock: false,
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

  if (vw < 720 && (side === "left" || side === "right")) {
    side = space.bottom >= space.top ? "bottom" : "top";
  }

  let top = 0;
  let left = 0;

  if (side === "bottom") {
    top = rect.top + rect.height + gap;
    left = rect.left + rect.width / 2 - cardW / 2;
  } else if (side === "top") {
    top = rect.top - cardH - gap;
    left = rect.left + rect.width / 2 - cardW / 2;
  } else if (side === "right") {
    top = rect.top + rect.height / 2 - cardH / 2;
    left = rect.left + rect.width + gap;
  } else {
    top = rect.top + rect.height / 2 - cardH / 2;
    left = rect.left - cardW - gap;
  }

  left = Math.min(Math.max(12, left), vw - cardW - 12);
  top = Math.min(Math.max(12, top), vh - cardH - 24);
  return { top, left, mobileDock: false };
}

function GuideSpotlight() {
  const { step, next, back, closeGuide, goToStep } = useGuide();
  const pathname = usePathname();
  const current = GUIDE_STEPS[step];
  const last = step === GUIDE_STEPS.length - 1;
  const first = step === 0;

  const [rect, setRect] = useState<Rect | null>(null);
  const [card, setCard] = useState(() =>
    typeof window !== "undefined"
      ? placeCard(null, "auto")
      : { top: 96, left: 24, mobileDock: false },
  );
  const [status, setStatus] = useState<"navigating" | "seeking" | "ready">(
    "navigating",
  );
  const targetRef = useRef<HTMLElement | null>(null);

  // Navigate + measure whenever step or path changes
  useEffect(() => {
    let cancelled = false;
    const needed = current.route;
    const onRoute = !needed || pathname === needed;

    if (!onRoute) {
      setStatus("navigating");
      setRect(null);
      setCard(placeCard(null, current.placement));
      return;
    }

    setStatus("seeking");
    targetRef.current = null;

    const settleAndMeasure = async () => {
      // Wait for route content to paint
      await new Promise((r) => setTimeout(r, 180));
      if (cancelled) return;

      const sel = guideSelector(current.target);
      let found: HTMLElement | null = null;

      for (let i = 0; i < 50; i++) {
        found = pickVisible(sel);
        if (found) break;
        await new Promise((r) => setTimeout(r, 80));
        if (cancelled) return;
      }

      if (cancelled) return;

      if (found) {
        found.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        });
        await new Promise((r) => setTimeout(r, 350));
        if (cancelled) return;
        const measured = readRect(found);
        targetRef.current = found;
        setRect(measured);
        setCard(placeCard(measured, current.placement));
      } else {
        targetRef.current = null;
        setRect(null);
        setCard(placeCard(null, current.placement));
      }
      setStatus("ready");
    };

    void settleAndMeasure();

    const sync = () => {
      const el = targetRef.current;
      if (!el || !document.contains(el)) return;
      const measured = readRect(el);
      setRect(measured);
      setCard(placeCard(measured, current.placement));
    };

    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
    };
  }, [step, current, pathname]);

  const hole = rect;
  const rx = hole
    ? Math.min(14, hole.width / 4, hole.height / 4)
    : 14;

  return (
    <div
      className="fixed inset-0 z-[200]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
    >
      {/* Dim pads around the hole (or full screen while seeking) */}
      {hole ? (
        <>
          <button
            type="button"
            aria-label="Skip guide"
            className="absolute left-0 right-0 top-0 z-[1] bg-black/70"
            style={{ height: Math.max(0, hole.top) }}
            onClick={() => closeGuide({ seen: true })}
          />
          <button
            type="button"
            aria-label="Skip guide"
            className="absolute left-0 z-[1] bg-black/70"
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
            className="absolute right-0 z-[1] bg-black/70"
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
            className="absolute bottom-0 left-0 right-0 z-[1] bg-black/70"
            style={{ top: hole.top + hole.height }}
            onClick={() => closeGuide({ seen: true })}
          />
          {/* Blue ring around target */}
          <div
            className="pointer-events-none absolute z-[1] transition-[top,left,width,height] duration-300"
            style={{
              top: hole.top,
              left: hole.left,
              width: hole.width,
              height: hole.height,
              borderRadius: rx,
              boxShadow:
                "0 0 0 2px #3c8aff, 0 0 28px 4px rgba(0,82,255,0.45)",
            }}
          />
        </>
      ) : (
        <button
          type="button"
          aria-label="Skip guide"
          className="absolute inset-0 z-[1] bg-black/70"
          onClick={() => closeGuide({ seen: true })}
        />
      )}

      {/* Tooltip - compact bottom sheet on mobile */}
      <div
        data-guide-card="true"
        className={cn(
          "guide-panel absolute z-[2] shadow-[0_24px_60px_rgba(0,0,0,0.55)]",
          card.mobileDock
            ? "left-3 right-3 w-auto max-h-[min(38vh,17.5rem)] overflow-y-auto rounded-2xl px-3.5 py-3"
            : "w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl p-4",
        )}
        style={{
          top: card.mobileDock ? "auto" : card.top,
          bottom: card.mobileDock
            ? "calc(3.5rem + env(safe-area-inset-bottom, 0px) + 0.65rem)"
            : "auto",
          left: card.mobileDock ? undefined : card.left,
          background: "#f4f4f5",
          color: "#111111",
          border: "1px solid rgba(0,0,0,0.1)",
        }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        {card.mobileDock ? (
          <div
            className="mx-auto mb-2.5 h-1 w-8 rounded-full"
            style={{ background: "rgba(17,17,17,0.18)" }}
            aria-hidden
          />
        ) : null}
        <div className="flex items-center gap-1.5">
          {GUIDE_STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Step ${i + 1}`}
              onClick={() => goToStep(i)}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === step ? 18 : 5,
                background: i === step ? "#0052ff" : "rgba(17,17,17,0.28)",
              }}
            />
          ))}
          <span
            className="ml-auto text-[10px] font-medium tabular-nums sm:text-[11px]"
            style={{ color: "#71717a" }}
          >
            {step + 1}/{GUIDE_STEPS.length}
          </span>
        </div>

        <h2
          id="guide-title"
          className={cn(
            "font-semibold tracking-tight",
            card.mobileDock
              ? "mt-2 text-[0.95rem] leading-snug"
              : "mt-3 text-lg",
          )}
          style={{ color: "#111111" }}
        >
          {current.title}
        </h2>
        <p
          className={cn(
            card.mobileDock
              ? "mt-1 text-[0.8rem] leading-snug line-clamp-3"
              : "mt-1.5 text-sm leading-5",
          )}
          style={{ color: "#3f3f46" }}
        >
          {current.body}
        </p>
        <p
          className={cn(
            "text-xs",
            card.mobileDock ? "mt-1.5 line-clamp-1" : "mt-2",
          )}
          style={{ color: "#71717a" }}
        >
          {status === "navigating"
            ? `Opening ${current.route}…`
            : status === "seeking"
              ? "Finding this control…"
              : (current.hint ?? "Use Next to continue.")}
        </p>

        <div
          className={cn(
            "flex items-center justify-between gap-2",
            card.mobileDock ? "mt-2.5" : "mt-4",
          )}
        >
          <button
            type="button"
            onClick={() => closeGuide({ seen: true })}
            className="text-sm font-medium"
            style={{ color: "#71717a" }}
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {!first ? (
              <button
                type="button"
                onClick={back}
                className="h-8 rounded-lg px-3 text-[0.8rem] font-medium"
                style={{ color: "#27272a", background: "rgba(0,0,0,0.08)" }}
              >
                Back
              </button>
            ) : null}
            <button
              type="button"
              onClick={next}
              className="h-8 rounded-lg px-3.5 text-[0.8rem] font-semibold text-white"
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

"use client";

import type { LucideIcon } from "lucide-react";
import { Bell, Radio, Star, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export type RailTab = "feed" | "watch" | "board" | "following";

const ITEMS: {
  id: RailTab;
  label: string;
  hint: string;
  Icon: LucideIcon;
}[] = [
  { id: "feed", label: "Feed", hint: "Live stock-pair flow", Icon: Radio },
  { id: "watch", label: "Watch", hint: "Starred pairs", Icon: Star },
  { id: "following", label: "Alerts", hint: "Basis thresholds", Icon: Bell },
  { id: "board", label: "Board", hint: "Volume leaders", Icon: Trophy },
];

export function SideRail({
  tab,
  onChange,
}: {
  tab: RailTab;
  onChange: (t: RailTab) => void;
}) {
  return (
    <nav
      aria-label="Discover panels"
      className="panel z-[2] flex gap-1 rounded-[1.75rem] p-1.5 lg:sticky lg:top-20 lg:flex-col lg:gap-1.5"
    >
      {ITEMS.map(({ id, label, hint, Icon }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            title={hint}
            aria-label={label}
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={cn(
              "group relative flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-[10px] font-semibold tracking-wide transition md:flex-none md:py-3",
              active
                ? "bg-[var(--base-blue-ui)] text-white shadow-[0_0_20px_var(--glow)]"
                : "text-[var(--steel)] hover:bg-white/[0.04] hover:text-white",
            )}
          >
            <Icon
              size={18}
              strokeWidth={active ? 2.25 : 1.75}
              className={cn(
                "transition",
                active ? "scale-105" : "opacity-80 group-hover:opacity-100",
              )}
            />
            <span className="leading-none">{label}</span>
            {active && (
              <span className="absolute -right-0.5 top-1/2 hidden h-6 w-0.5 -translate-y-1/2 rounded-full bg-white/80 md:block" />
            )}
          </button>
        );
      })}
    </nav>
  );
}

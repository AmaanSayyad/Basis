"use client";

import posthog from "posthog-js";
import { track } from "@vercel/analytics";
import type { AnalyticsEvent } from "@/lib/analytics";

/** Fire product events to PostHog (if configured) + Vercel custom events. */
export function useAnalytics() {
  function capture(
    event: AnalyticsEvent | string,
    properties?: Record<string, string | number | boolean | null>,
  ) {
    try {
      track(event, properties);
    } catch {
      /* ignore — Analytics may be off locally */
    }
    try {
      if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
        posthog.capture(event, properties);
      }
    } catch {
      /* ignore */
    }
  }

  return { capture };
}

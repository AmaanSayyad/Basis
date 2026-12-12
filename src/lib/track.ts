import { track } from "@vercel/analytics";
import type { AnalyticsEvent } from "./analytics";

/** Fire-and-forget product event (safe on server & client). */
export function trackEvent(
  event: AnalyticsEvent | string,
  properties?: Record<string, string | number | boolean | null>,
) {
  try {
    track(event, properties);
  } catch {
    /* ignore */
  }

  if (typeof window === "undefined") return;
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;

  void import("posthog-js")
    .then(({ default: posthog }) => {
      try {
        posthog.capture(event, properties);
      } catch {
        /* ignore */
      }
    })
    .catch(() => {
      /* ignore */
    });
}

"use client";
// Which layout a run uses. Decided once when the run starts (D9) and kept, so a test never
// switches layout in the middle. Phones: narrow viewport, or a landscape phone (short + touch).
import { useEffect, useState, useSyncExternalStore } from "react";
import { MOBILE_MAX_WIDTH_PX } from "../config";
import type { Layout } from "../test-types";

export const MOBILE_QUERY = `(max-width: ${MOBILE_MAX_WIDTH_PX}px), (max-height: 500px) and (pointer: coarse)`;

export function detectLayout(matches: (q: string) => boolean): Layout {
  return matches(MOBILE_QUERY) ? "mobile" : "desktop";
}

/** null until mounted (no window during SSR). `forced` wins (dev sandbox). */
export function useRunLayout(forced?: Layout): Layout | null {
  const [detected, setDetected] = useState<Layout | null>(forced ?? null);
  useEffect(() => {
    if (forced) return;
    const id = window.requestAnimationFrame(() => {
      setDetected((prev) => prev ?? detectLayout((q) => window.matchMedia(q).matches));
    });
    return () => window.cancelAnimationFrame(id);
  }, [forced]);
  return forced ?? detected;
}

const subscribeLandscape = (onChange: () => void) => {
  const mq = window.matchMedia("(orientation: landscape)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** Live: is the screen wider than tall? Used for the "turn your phone" overlay on the mobile layout. */
export function useLandscape(): boolean {
  return useSyncExternalStore(
    subscribeLandscape,
    () => window.matchMedia("(orientation: landscape)").matches,
    () => false,
  );
}

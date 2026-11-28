"use client";
// Small helpers shared by several tests.
import { useEffect, useRef } from "react";

export const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** Calls `complete` once, `delayMs` after `ready` last became true and nothing changed (`deps`). */
export function useAutoComplete(ready: boolean, deps: unknown[], complete: () => void, delayMs = 800) {
  const completeRef = useRef(complete);
  useEffect(() => {
    completeRef.current = complete;
  });
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => completeRef.current(), delayMs);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, delayMs, ...deps]);
}

/** Keep-mode retry: call `unlock` each time the shell starts a new try (attempt > 0 changed),
 *  e.g. to clear a `saved` / `sent` / `inserted` flag so the person can fix their work. */
export function useRetryUnlock(attempt: number, unlock: () => void) {
  const ref = useRef(unlock);
  useEffect(() => {
    ref.current = unlock;
  });
  useEffect(() => {
    if (attempt > 0) ref.current();
  }, [attempt]);
}

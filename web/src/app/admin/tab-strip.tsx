"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// One row of tabs that never scrolls on its own: no wheel, trackpad or swipe drift, and never up
// and down. When the tabs don't fit, arrow buttons page through them, always stopping on a whole
// tab; each arrow is greyed out at its end and the edge fades where more tabs are hidden.
// The current tab is brought into view on load, and keyboard focus scrolls to any tab.

const FADE_PX = 32;

/** Fade out an edge only where tabs continue past it. */
function edgeMask(left: boolean, right: boolean): string | undefined {
  if (left && right) return `linear-gradient(to right, transparent, black ${FADE_PX}px, black calc(100% - ${FADE_PX}px), transparent)`;
  if (left) return `linear-gradient(to right, transparent, black ${FADE_PX}px)`;
  if (right) return `linear-gradient(to right, black calc(100% - ${FADE_PX}px), transparent)`;
  return undefined;
}

export function TabStrip({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const update = useCallback(() => {
    const el = viewport.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 1);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update]);

  /** Right: the first tab cut off on the right moves to the left edge. Left: the reverse. */
  const page = (direction: -1 | 1) => {
    const el = viewport.current;
    if (!el) return;
    const tabs = [...el.children] as HTMLElement[];
    const start = el.scrollLeft;
    const end = start + el.clientWidth;
    let target: number;
    if (direction > 0) {
      const cut = tabs.find((t) => t.offsetLeft + t.offsetWidth > end + 1);
      target = cut ? cut.offsetLeft - FADE_PX : el.scrollWidth;
    } else {
      const cut = tabs.findLast((t) => t.offsetLeft < start - 1);
      target = cut ? cut.offsetLeft + cut.offsetWidth + FADE_PX - el.clientWidth : 0;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: Math.max(0, target), behavior: reduce ? "auto" : "smooth" });
  };

  const overflowing = canLeft || canRight;

  // Centre the current tab, again once the arrows appear (they take room from the row).
  useEffect(() => {
    const el = viewport.current;
    const current = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && current) el.scrollLeft = current.offsetLeft - (el.clientWidth - current.offsetWidth) / 2;
  }, [overflowing]);

  return (
    // The hairline under the tabs is an inset shadow, so the active tab's underline covers it
    // without sticking out of the row (that 1px overhang is what made the old strip scroll vertically).
    <div className="flex items-stretch shadow-[inset_0_-1px_0_var(--color-line)]">
      {overflowing && <Arrow direction={-1} disabled={!canLeft} onClick={() => page(-1)} />}
      <div
        ref={viewport}
        className="relative flex min-w-0 flex-1 overflow-hidden"
        style={{ maskImage: edgeMask(canLeft, canRight), WebkitMaskImage: edgeMask(canLeft, canRight) }}
      >
        {children}
      </div>
      {overflowing && <Arrow direction={1} disabled={!canRight} onClick={() => page(1)} />}
    </div>
  );
}

function Arrow({ direction, disabled, onClick }: { direction: -1 | 1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction < 0 ? "Předchozí průzkumy" : "Další průzkumy"}
      className="inline-flex w-11 shrink-0 items-center justify-center rounded-xl text-ink-muted hover:bg-line/60 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2}>
        <path
          d={direction < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

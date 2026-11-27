"use client";
// Numbered badges over every explained control (guide mode) and a dashed outline around one control
// (the selected explanation or a task hint). Positions are measured from `[data-guide]` elements.
import { useEffect, useState, type RefObject } from "react";
import { GUIDE } from "./guide";

interface Box {
  id: string;
  n: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** First element with this guide id that is visible inside the root (scrolled-out cells are skipped). */
export function findGuideElement(root: HTMLElement, id: string): HTMLElement | null {
  const r = root.getBoundingClientRect();
  for (const el of root.querySelectorAll<HTMLElement>(`[data-guide="${id}"]`)) {
    const b = el.getBoundingClientRect();
    if (b.width === 0 || b.height === 0) continue;
    if (b.right < r.left + 4 || b.left > r.right - 4 || b.bottom < r.top + 4 || b.top > r.bottom - 4) continue;
    // Inside a scroller: skip cells hidden under the sticky label column or scrolled away.
    const sc = el.closest<HTMLElement>("[data-chart-scroller]");
    if (sc && !el.closest(".sticky")) {
      const s = sc.getBoundingClientRect();
      if (b.left < s.left + 176 || b.right > s.right || b.top < s.top || b.bottom > s.bottom) continue;
    }
    return el;
  }
  return null;
}

export function GuideOverlay({ rootRef, badges, outline }: { rootRef: RefObject<HTMLDivElement | null>; badges: boolean; outline: string | null }) {
  const [boxes, setBoxes] = useState<Box[]>([]);

  useEffect(() => {
    if (!badges && !outline) return;
    const measure = () => {
      const root = rootRef.current;
      if (!root) return;
      const r = root.getBoundingClientRect();
      const ids = badges ? GUIDE.map((g) => g.id) : [outline!];
      const next: Box[] = [];
      ids.forEach((id) => {
        const el = findGuideElement(root, id);
        if (!el) return;
        const b = el.getBoundingClientRect();
        next.push({ id, n: GUIDE.findIndex((g) => g.id === id) + 1, x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height });
      });
      setBoxes((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    measure();
    const t = window.setInterval(measure, 300);
    window.addEventListener("resize", measure);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("resize", measure);
    };
  }, [badges, outline, rootRef]);

  const shown = badges || outline ? boxes.filter((b) => badges || b.id === outline) : [];
  return (
    <div className="pointer-events-none absolute inset-0 z-50" aria-hidden>
      {shown.map((b) => (
        <div key={b.id}>
          {b.id === outline && (
            <div
              className="absolute rounded-md border-[3px] border-dashed border-amber-500 motion-safe:animate-pulse"
              style={{ left: b.x - 4, top: b.y - 4, width: b.w + 8, height: b.h + 8 }}
            />
          )}
          {badges && b.n > 0 && (
            <span
              className={`absolute flex size-5 items-center justify-center rounded-full text-xs font-bold shadow ring-2 ring-white ${
                b.id === outline ? "bg-amber-500 text-black" : "bg-amber-800 text-white"
              }`}
              style={{ left: Math.max(2, b.x - 14), top: Math.max(2, b.y - 12) }}
            >
              {b.n}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

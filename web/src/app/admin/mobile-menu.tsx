"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

// Phone and tablet top bar: brand, a "Nabídka" button and the logout button (always visible:
// hospital computers are shared). The bar sticks to the top, so the menu is one tap away on long
// pages. The menu opens over the page and scrolls on its own; it closes when a link in it is
// followed, on Escape, or on a tap outside it.

export function MobileMenu({ brand, logout, children }: { brand: ReactNode; logout: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <div
      ref={root}
      className="no-print sticky top-0 z-20 border-b border-line bg-canvas xl:hidden"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <div className="flex items-center gap-2 px-5 py-2 sm:px-8">
        <div className="mr-auto min-w-0">{brand}</div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-3 text-lg font-semibold text-ink hover:bg-surface sm:px-4 ${
            open ? "bg-surface" : ""
          }`}
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
          >
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          <span>Nabídka</span>
        </button>
        {logout}
      </div>
      <nav
        id={panelId}
        aria-label="Správa"
        hidden={!open}
        onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
        className="absolute inset-x-5 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-3xl border border-line bg-surface p-3 shadow-lg sm:inset-x-8 sm:left-auto sm:w-96"
      >
        {children}
      </nav>
    </div>
  );
}

"use client";
// Right-click menu inside the (scaled) frame, like an ordinary desktop app's. Portalled into the frame.
import { useContext, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { FrameScaleContext, toFramePoint } from "./frame-context";

export interface ContextMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
  helpId?: string;
}

const FRAME_W = 960;
const FRAME_H = 600;
const MENU_W = 220;

/** State + opener for a context menu. `open(e)` works for a mouse right-click and for the keyboard
 *  context-menu key / Shift+F10 (then the menu opens at the element). */
export function useContextMenu() {
  const { scale, frameRef } = useContext(FrameScaleContext);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const open = (e: ReactMouseEvent<HTMLElement>) => {
    e.preventDefault();
    const frame = frameRef.current;
    if (!frame) return;
    let cx = e.clientX;
    let cy = e.clientY;
    if (cx === 0 && cy === 0) {
      const r = e.currentTarget.getBoundingClientRect();
      cx = r.left + 12;
      cy = r.bottom;
    }
    setAt(toFramePoint(cx, cy, frame, scale));
  };
  return { at, open, close: () => setAt(null) };
}

export function ContextMenu({
  at,
  items,
  onSelect,
  onClose,
}: {
  at: { x: number; y: number } | null;
  items: ContextMenuItem[];
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const { frame } = useContext(FrameScaleContext);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!at) return;
    ref.current?.querySelector<HTMLElement>("[role=menuitem]:not([disabled])")?.focus();
  }, [at]);

  if (!at || !frame) return null;
  const h = items.length * 40 + 8;
  const x = Math.min(at.x, FRAME_W - MENU_W - 4);
  const y = Math.min(at.y, FRAME_H - h - 4);

  return createPortal(
    <div
      className="absolute inset-0 z-[60]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onContextMenu={(e) => {
        e.preventDefault();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="menu"
        style={{ left: x, top: y, width: MENU_W }}
        className="os-pop-in absolute rounded-md border border-line bg-[#faf9f6] p-1 shadow-[0_8px_24px_rgba(29,29,31,0.14)]"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onClose();
            return;
          }
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          e.preventDefault();
          const els = [...(ref.current?.querySelectorAll<HTMLElement>("[role=menuitem]:not([disabled])") ?? [])];
          const i = els.indexOf(document.activeElement as HTMLElement);
          els[(i + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length]?.focus();
        }}
      >
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            role="menuitem"
            data-help-id={it.helpId}
            disabled={it.disabled}
            onClick={() => {
              onClose();
              onSelect(it.id);
            }}
            className="flex h-10 w-full items-center justify-between rounded-sm px-3 text-left text-sm font-medium text-ink hover:bg-accent-soft/75 focus:bg-accent-soft focus:outline-none disabled:text-ink-muted/50 disabled:hover:bg-transparent"
          >
            <span>{it.label}</span>
            {it.shortcut && <span className="text-xs text-ink-muted">{it.shortcut}</span>}
          </button>
        ))}
      </div>
    </div>,
    frame,
  );
}

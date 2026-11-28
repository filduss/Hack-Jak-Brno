"use client";
// Help visuals (plans/tests/shared/mock-os-kit.md §4). Shown once the person has opened a test's help (TestFrame: the "Nápověda" button is always there, it expands after helpAfterMs).
import { useContext, useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FrameScaleContext, toFramePoint } from "./frame-context";

interface HighlightProps {
  active: boolean;
  label?: string;
  children: ReactNode;
  className?: string;
  shape?: "rect" | "round";
  badgeSide?: "left" | "right";
}

/** Dashed, pulsing amber outline with a text badge (visible without colour). Children stay interactive. */
export function Highlight({ active, label = "Sem", children, className = "", shape = "rect", badgeSide = "right" }: HighlightProps) {
  const badgeId = useId();
  return (
    <div className={`relative ${className}`} aria-describedby={active ? badgeId : undefined}>
      {children}
      {active && (
        <>
          <span
            aria-hidden
            className={`pointer-events-none absolute -inset-1 z-30 border-[3px] border-dashed border-amber-500 motion-safe:animate-pulse ${
              shape === "round" ? "rounded-full" : "rounded-lg"
            }`}
          />
          <span
            id={badgeId}
            className={`pointer-events-none absolute -top-3 z-30 rounded bg-amber-500 px-1.5 py-0.5 text-xs font-bold whitespace-nowrap text-black ${
              badgeSide === "left" ? "left-1" : "right-1"
            }`}
          >
            {label}
          </span>
        </>
      )}
    </div>
  );
}

interface HelpPointerProps {
  active: boolean;
  fromHelpId: string;
  toHelpId: string;
  label?: string;
}

interface Points {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Animated hand + dashed arrow from one `data-help-id` element to another, in frame coordinates. */
export function HelpPointer({ active, fromHelpId, toHelpId, label }: HelpPointerProps) {
  const { scale, frameRef, frame } = useContext(FrameScaleContext);
  const [pts, setPts] = useState<Points | null>(null);

  useEffect(() => {
    if (!active) return;
    const measure = () => {
      const frame = frameRef.current;
      if (!frame) return;
      const a = frame.querySelector<HTMLElement>(`[data-help-id="${fromHelpId}"]`);
      const b = frame.querySelector<HTMLElement>(`[data-help-id="${toHelpId}"]`);
      if (!a || !b) {
        setPts(null);
        return;
      }
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const p0 = toFramePoint(ra.left + ra.width / 2, ra.top + ra.height / 2, frame, scale);
      const p1 = toFramePoint(rb.left + rb.width / 2, rb.top + rb.height / 2, frame, scale);
      setPts((old) =>
        old && Math.abs(old.x0 - p0.x) < 1 && Math.abs(old.y0 - p0.y) < 1 && Math.abs(old.x1 - p1.x) < 1 && Math.abs(old.y1 - p1.y) < 1
          ? old
          : { x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y },
      );
    };
    measure();
    const t = window.setInterval(measure, 500);
    return () => window.clearInterval(t);
  }, [active, fromHelpId, toHelpId, frameRef, scale]);

  if (!active || !pts || !frame) return null;
  // Portalled into the frame so the coordinates (frame space) are exact wherever the test renders it.
  return createPortal(
    <div className="pointer-events-none absolute inset-0 z-[55]" aria-hidden>
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <marker id="help-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" fill="#d97706" />
          </marker>
        </defs>
        <line
          x1={pts.x0}
          y1={pts.y0}
          x2={pts.x1}
          y2={pts.y1}
          stroke="#d97706"
          strokeWidth={3}
          strokeDasharray="8 6"
          markerEnd="url(#help-arrow)"
        />
      </svg>
      <div
        className="help-hand"
        style={
          {
            "--hx0": `${pts.x0}px`,
            "--hy0": `${pts.y0}px`,
            "--hx1": `${pts.x1}px`,
            "--hy1": `${pts.y1}px`,
          } as React.CSSProperties
        }
      >
        <span className="block size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500 ring-4 ring-amber-400/40 shadow-md" />
        {label && (
          <span className="absolute top-3 left-2 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-bold whitespace-nowrap text-black shadow-xs">
            {label}
          </span>
        )}
      </div>
    </div>,
    frame,
  );
}

/**
 * A <Highlight> for elements the test cannot wrap (they live inside kit components, e.g. the
 * Composer's send button or a row of the FilePicker): finds `[data-help-id=helpId]` in the frame
 * and draws the dashed outline + badge over it.
 */
export function HelpOutline({ active, helpId, label }: { active: boolean; helpId: string; label?: string }) {
  const { scale, frameRef, frame } = useContext(FrameScaleContext);
  const [r, setR] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useEffect(() => {
    if (!active) return;
    const measure = () => {
      const frame = frameRef.current;
      const el = frame?.querySelector<HTMLElement>(`[data-help-id="${helpId}"]`);
      if (!frame || !el) return setR(null);
      const b = el.getBoundingClientRect();
      const p = toFramePoint(b.left, b.top, frame, scale);
      setR((old) =>
        old && Math.abs(old.x - p.x) < 1 && Math.abs(old.y - p.y) < 1 && Math.abs(old.w - b.width / scale) < 1
          ? old
          : { x: p.x, y: p.y, w: b.width / scale, h: b.height / scale },
      );
    };
    measure();
    const t = window.setInterval(measure, 300);
    return () => window.clearInterval(t);
  }, [active, helpId, frameRef, scale]);
  if (!active || !r || !frame) return null;
  return createPortal(
    <div className="pointer-events-none absolute z-[55]" style={{ left: r.x, top: r.y, width: r.w, height: r.h }}>
      <Highlight active label={label} className="h-full w-full">
        <div className="h-full w-full" />
      </Highlight>
    </div>,
    frame,
  );
}

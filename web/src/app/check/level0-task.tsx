"use client";
// Level 0 gate (assessment-designer P5): can this person move something on screen at all?
// One action: move the circle into the marked spot, by dragging (mouse, finger) or by
// tapping the circle and then the spot (also works with the keyboard).
// Fails after LEVEL0_TIME_LIMIT_S without any interaction. No countdown is shown.
import { useCallback, useEffect, useRef, useState, useTransition, type PointerEvent } from "react";
import { completeLevel0, logout } from "@/app/actions";
import { grantRunStep } from "@/app/run-gate";
import { Button, Heading, Lead } from "@/components/ui";
import { LEVEL0_TIME_LIMIT_S } from "@/lib/config";

type Status = "waiting" | "selected" | "passed" | "not_passed";

const DRAG_THRESHOLD_PX = 6;
const PASS_PAUSE_MS = 1200;

export function Level0Task() {
  const [status, setStatus] = useState<Status>("waiting");
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [, startTransition] = useTransition();

  const pieceRef = useRef<HTMLButtonElement>(null);
  const targetRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ startX: number; startY: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const statusRef = useRef<Status>("waiting");
  const timer = useRef<number | undefined>(undefined);

  const update = (s: Status) => {
    statusRef.current = s;
    setStatus(s);
  };

  const done = status === "passed" || status === "not_passed";

  // Inactivity timer, re-armed on every interaction.
  const arm = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (statusRef.current === "passed") return;
      update("not_passed");
      startTransition(() => completeLevel0(false));
    }, LEVEL0_TIME_LIMIT_S * 1000);
  }, []);

  useEffect(() => {
    arm();
    return () => window.clearTimeout(timer.current);
  }, [arm]);

  function pass() {
    window.clearTimeout(timer.current);
    // Snap the circle into the centre of the target.
    const piece = pieceRef.current?.getBoundingClientRect();
    const target = targetRef.current?.getBoundingClientRect();
    if (piece && target) {
      setOffset((o) => ({
        x: o.x + target.left + target.width / 2 - (piece.left + piece.width / 2),
        y: o.y + target.top + target.height / 2 - (piece.top + piece.height / 2),
      }));
    }
    update("passed");
    window.setTimeout(() => {
      grantRunStep("workplace");
      startTransition(() => completeLevel0(true));
    }, PASS_PAUSE_MS);
  }

  function isOverTarget() {
    const piece = pieceRef.current?.getBoundingClientRect();
    const target = targetRef.current?.getBoundingClientRect();
    if (!piece || !target) return false;
    const cx = piece.left + piece.width / 2;
    const cy = piece.top + piece.height / 2;
    return cx >= target.left && cx <= target.right && cy >= target.top && cy <= target.bottom;
  }

  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (done) return;
    arm();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX - offset.x, startY: e.clientY - offset.y, moved: false };
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d) return;
    const x = e.clientX - d.startX;
    const y = e.clientY - d.startY;
    if (!d.moved && Math.hypot(x - offset.x, y - offset.y) < DRAG_THRESHOLD_PX) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
    }
    setOffset({ x, y });
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return; // a plain tap: handled by onClick
    suppressClick.current = true;
    setDragging(false);
    if (isOverTarget()) pass();
    else setOffset({ x: 0, y: 0 }); // glide back to the start
  }

  function onPieceClick() {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (done) return;
    arm();
    update(statusRef.current === "selected" ? "waiting" : "selected");
  }

  function onTargetClick() {
    if (done) return;
    arm();
    if (statusRef.current === "selected") pass();
  }

  if (status === "not_passed") {
    return (
      <div>
        <Heading>Pomůžeme vám s prvními kroky</Heading>
        <Lead>
          Požádejte prosím kolegu nebo svého vedoucího, ať vám ukáže, jak se s počítačem pracuje. Pak se sem vraťte se
          stejným kódem.
        </Lead>
        <form action={logout} className="mt-10">
          <Button type="submit">Rozumím</Button>
        </form>
      </div>
    );
  }

  const instruction =
    status === "passed"
      ? "Výborně, to je ono."
      : status === "selected"
        ? "Teď klepněte na vyznačené místo."
        : "Přesuňte kolečko do vyznačeného místa.";

  return (
    <div>
      <Heading>Nejdřív malé vyzkoušení</Heading>
      <p
        aria-live="polite"
        className={`mt-3 text-lg ${status === "passed" ? "font-semibold text-ok" : "text-ink-muted"}`}
      >
        {instruction}
      </p>

      <div className="relative mt-10 flex h-72 items-center justify-between rounded-3xl border border-line bg-surface px-6 sm:px-14">
        <button
          ref={pieceRef}
          type="button"
          aria-label="Kolečko"
          aria-pressed={status === "selected"}
          disabled={done}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={onPieceClick}
          style={{ transform: `translate(${offset.x}px, ${offset.y}px)`, touchAction: "none" }}
          className={`relative z-10 size-22 shrink-0 cursor-grab rounded-full bg-accent shadow-[0_6px_20px_rgba(14,110,103,0.35)] active:cursor-grabbing disabled:cursor-default ${
            dragging ? "scale-105" : "transition-transform duration-300 ease-out"
          } ${status === "selected" ? "ring-4 ring-accent/30 ring-offset-4" : ""}`}
        />
        <button
          ref={targetRef}
          type="button"
          aria-label="Vyznačené místo"
          disabled={done}
          onClick={onTargetClick}
          className={`flex size-30 shrink-0 items-center justify-center rounded-full border-[3px] border-dashed transition-colors ${
            status === "passed" ? "border-ok bg-ok-soft" : "border-line-strong bg-canvas"
          }`}
        />
      </div>

      <p className="mt-6 text-center text-base text-ink-muted">Chyťte kolečko myší nebo prstem.</p>
    </div>
  );
}

"use client";
// The one page structure of every Stage and Step (Stage 1 warm-up and round mock-PC tasks):
//   - top row: mouse logo top left, "Odejít" + progress top right, the assignment ("Úkol") bar
//     centred between them, as wide as the task frame and of fixed height (two title lines);
//   - the task frame right under it: the largest 960×600 (16:10) box that fits, white with one
//     border. Tests render the mock PC scaled into it (children as a function of the scale);
//     a Stage 1 Step is centred in the very same box, so every task has the same size and place;
//   - under the logo on the left: Stage 1 shows its orange "Nápověda" button there (after the
//     step's timeout it expands; a click opens the hint with "Přeskočit krok"); round tests have no
//     help and show a quiet "Další úkol" button instead. It sits in the left margin, so on a
//     standard monitor (1920×1080) it never covers the frame;
//   - the task's own button ("Hotovo") beside the frame, bottom right.
// On wide screens SIDE_PX stays free on both sides of the frame for help and "Hotovo"; it only
// costs frame size where the width, not the height, is the limit (e.g. 5:4 monitors).
// Nothing appearing moves anything else, and the page never scrolls.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { FRAME_HEIGHT, FRAME_WIDTH } from "../config";
import { BrandMark, LeaveForm } from "@/components/top-bar";
import { Button } from "@/components/ui";

const MAX_SCALE = 1.25;
const BORDER_PX = 2;
/** Kept free left and right of the frame (help, "Hotovo") once the area is at least WIDE_MIN_PX wide. */
const SIDE_PX = 200;
const WIDE_MIN_PX = 980;
const GAP_PX = 16;
const HELP_MIN_PX = 240;
const HELP_MAX_PX = 360;

export type ProgressInfo =
  | { kind: "steps"; step: number; total: number }
  | { kind: "rounds"; round: number; task: number };

export interface StageLayoutProps {
  progress: ProgressInfo;
  title: string;
  hint?: string;
  /** Shown in the assignment bar once the task is done (priority: feedback > hint). */
  feedback?: { text: string; tone: "done" | "neutral" };
  /** The task's help: the button, expanded once `offered` (help timeout passed), then (open) the hint. */
  help?: { text: string; offered: boolean; open: boolean; onOpen: () => void; onSkip: () => void };
  /** Round tests: "Další úkol" for someone who is lost. Ends the task as not done. */
  skip?: { onSkip: () => void };
  /** While true the task stays visible (the user sees the result) but can't be changed. */
  locked?: boolean;
  /** The task's own button(s), e.g. "Hotovo", bottom right next to the frame. */
  actions?: ReactNode;
  /** A Stage 1 Step (centred in the frame) or, as a function of the scale, the mock PC. */
  children?: ReactNode | ((scale: number) => ReactNode);
  /** Admin test lab: no participant session there, so the participant's "Odejít" is left out. */
  hideLeave?: boolean;
}

export function StageLayout({
  progress,
  title,
  hint,
  feedback,
  help,
  skip,
  locked = false,
  actions,
  children,
  hideLeave = false,
}: StageLayoutProps) {
  // The frame is the largest 16:10 box that fits the area under the top row. It is absolutely
  // positioned, so it never sizes the area it is measured from.
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const measure = () => setArea({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const side = area.w >= WIDE_MIN_PX ? SIDE_PX : 0;
  const scale =
    area.w && area.h
      ? Math.max(0, Math.min(MAX_SCALE, (area.w - 2 * side - 2 * BORDER_PX) / FRAME_WIDTH, (area.h - 2 * BORDER_PX) / FRAME_HEIGHT))
      : 0;
  const frameW = FRAME_WIDTH * scale + 2 * BORDER_PX;
  const frameH = FRAME_HEIGHT * scale + 2 * BORDER_PX;
  const frameLeft = (area.w - frameW) / 2;
  const helpWidth = Math.min(HELP_MAX_PX, Math.max(HELP_MIN_PX, frameLeft - GAP_PX));
  const showOkBorder = locked && feedback?.tone === "done";

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col bg-surface px-4 pt-3 pb-4 sm:px-6">
      <header className="relative shrink-0">
        {/* Corners. Below lg they sit in their own row above the assignment bar. */}
        <div className="pointer-events-none flex items-start justify-between gap-4 lg:absolute lg:inset-x-0 lg:top-0">
          <div className="pointer-events-auto">
            <BrandMark small />
          </div>
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            {!hideLeave && <LeaveForm small />}
            <Progress progress={progress} />
          </div>
        </div>
        <section
          aria-label="Úkol"
          style={{ width: scale ? frameW : undefined }}
          className="mx-auto mt-2 flex min-h-28 max-w-full flex-col justify-center rounded-2xl bg-accent-soft px-6 py-2 text-center lg:mt-0 lg:max-w-[calc(100%-30rem)]"
        >
          <h1 className="text-xl leading-tight font-semibold tracking-tight text-balance sm:text-2xl">{title}</h1>
          {/* Hint and feedback share one slot that always keeps its height (one line even without
              a hint): feedback replaces the hint, so nothing jumps. */}
          <div className="relative mt-1 text-lg">
            <p className={`text-ink-muted ${feedback ? "invisible" : ""}`}>{hint ?? " "}</p>
            {feedback && (
              <p
                role="status"
                className={`os-pop-in absolute inset-0 flex items-center justify-center font-semibold ${
                  feedback.tone === "done" ? "text-ok" : "text-ink-muted"
                }`}
              >
                {feedback.tone === "done" ? `✓ ${feedback.text}` : feedback.text}
              </p>
            )}
          </div>
        </section>
      </header>

      <div ref={areaRef} className="relative mt-3 min-h-0 flex-1">
        {children && (
          <div
            inert={locked}
            style={{
              width: frameW,
              height: frameH,
              left: frameLeft,
              visibility: scale ? "visible" : "hidden",
            }}
            className={`absolute top-0 overflow-hidden rounded-2xl border-2 bg-surface shadow-[0_12px_36px_rgba(29,29,31,0.08)] transition-colors ${showOkBorder ? "border-ok" : "border-line-strong"}`}
          >
            {typeof children === "function" ? (
              children(scale || 1)
            ) : (
              <div className="flex size-full items-center justify-center p-6">{children}</div>
            )}
          </div>
        )}
        {help && <HelpCorner help={help} width={helpWidth} disabled={locked} />}
        {!help && skip && (
          <div className="absolute top-0 left-0 z-20">
            <Button variant="secondary" onClick={skip.onSkip} disabled={locked}>
              Další úkol
            </Button>
          </div>
        )}
        {actions && (
          <div
            className="absolute flex items-end"
            style={side ? { left: frameLeft + frameW + GAP_PX, top: 0, height: frameH } : { right: 0, bottom: 0 }}
          >
            {actions}
          </div>
        )}
      </div>
    </main>
  );
}

function Progress({ progress }: { progress: ProgressInfo }) {
  if (progress.kind === "rounds") {
    return (
      <div className="pointer-events-none flex items-center gap-2 select-none">
        <div
          role="progressbar"
          aria-label="Postup"
          aria-valuemin={1}
          aria-valuemax={4}
          aria-valuenow={progress.round}
          aria-valuetext={`Kolo ${progress.round} ze 4, úkol ${progress.task}`}
          className="flex w-24 gap-1"
        >
          {[1, 2, 3, 4].map((r) => (
            <span
              key={r}
              aria-hidden
              className={`h-1.5 flex-1 rounded-full ${
                r < progress.round ? "bg-line-strong" : r === progress.round ? "bg-accent" : "bg-line"
              }`}
            />
          ))}
        </div>
        <span aria-hidden className="text-sm text-ink-muted">
          Kolo {progress.round} · úkol {progress.task}
        </span>
      </div>
    );
  }
  const { step, total } = progress;
  return (
    <div className="pointer-events-none flex items-center gap-2 select-none">
      <div
        role="progressbar"
        aria-label="Postup"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={`Hotovo ${step} z ${total}`}
        className="flex w-28 gap-1"
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} aria-hidden className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-line-strong" : "bg-line"}`} />
        ))}
      </div>
      <span aria-hidden className="text-sm text-ink-muted">
        {Math.min(step + 1, total)} / {total}
      </span>
    </div>
  );
}

/** Left margin under the logo: first a "Nápověda" button, then the hint itself (both orange). */
function HelpCorner({ help, width, disabled }: { help: NonNullable<StageLayoutProps["help"]>; width: number; disabled: boolean }) {
  return (
    <div className="absolute top-0 left-0 z-20" style={{ width }}>
      {help.open ? (
        <HintCard text={help.text} onSkip={help.onSkip} disabled={disabled} />
      ) : (
        <button
          type="button"
          onClick={help.onOpen}
          disabled={disabled}
          className={`inline-flex items-center justify-center rounded-2xl border-2 border-attention bg-attention-soft text-left text-lg leading-snug font-semibold text-attention transition-[padding,box-shadow,filter] duration-700 ease-out hover:brightness-95 disabled:opacity-60 ${
            help.offered ? "min-h-16 w-full px-5 py-3 shadow-[0_8px_30px_rgba(138,75,15,0.25)]" : "min-h-14 px-5"
          }`}
        >
          {help.offered ? (
            <span key="offered" className="transition-opacity duration-700 starting:opacity-0">
              Klikněte sem pro nápovědu
            </span>
          ) : (
            "Nápověda"
          )}
        </button>
      )}
    </div>
  );
}

/** Opened help. Takes the focus (the button that opened it is gone) and is announced. */
function HintCard({ text, onSkip, disabled }: { text: string; onSkip: () => void; disabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div className="os-pop-in rounded-2xl border-2 border-attention bg-attention-soft p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
      <div ref={ref} tabIndex={-1} role="status" className="text-lg leading-snug outline-none">
        <p>{text}</p>
      </div>
      <Button variant="secondary" onClick={onSkip} disabled={disabled} className="mt-4">
        Přeskočit krok
      </Button>
    </div>
  );
}

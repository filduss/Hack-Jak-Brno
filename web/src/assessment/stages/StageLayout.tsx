"use client";
// The one page structure of every Stage and Step (Stage 1 warm-up and round mock-PC tasks):
//   - slim utility bar: compact logo left, progress pill centred, subtle "Odejít" right;
//   - task prompt card right below it, aligned to the frame width, with a calm left accent bar
//     and an in-place feedback overlay (zero layout jump);
//   - the task frame: largest 960×600 (16:10) box that fits above the footer rail, crisp hairline
//     border and soft elevation on the warm paper canvas;
//   - aligned footer rail right below the frame: Stage 1 "Nápověda" or round "Přeskočit úkol"
//     and the task's own action ("Hotovo") on the right.
// Nothing appearing moves anything else, and the page never scrolls.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FRAME_HEIGHT, FRAME_WIDTH } from "../config";
import { BrandMark, LeaveForm } from "@/components/top-bar";

const MAX_SCALE = 1.12;
const BORDER_PX = 1;
const SIDE_CLEARANCE = 265;
const FOOTER_H = 64;
const FOOTER_GAP = 16;
const HELP_MIN_PX = 260;
const HELP_MAX_PX = 340;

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
  /** Round tests: "Přeskočit úkol" for someone who is lost. Ends the task as not done. */
  skip?: { onSkip: () => void };
  /** While true the task stays visible (the user sees the result) but can't be changed. */
  locked?: boolean;
  /** The task's own button(s), e.g. "Hotovo", bottom right below the frame. */
  actions?: ReactNode;
  /** A Stage 1 Step (centred in the frame) or, as a function of the scale, the mock PC. */
  children?: ReactNode | ((scale: number) => ReactNode);
  /** Admin test lab: no participant session there, so the participant's "Odejít" is left out. */
  hideLeave?: boolean;
}

export function StageLayout({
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
  // The frame is the largest 16:10 box that fits the area under the prompt card (with room for the
  // aligned footer rail underneath). It is absolutely positioned, so it never sizes its parent.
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

  const hasFooter = Boolean(help || skip || actions);
  const scaleSide =
    area.w && area.h
      ? Math.max(
          0,
          Math.min(
            MAX_SCALE,
            (area.w - 2 * SIDE_CLEARANCE - 2 * BORDER_PX) / FRAME_WIDTH,
            (Math.max(0, area.h - 16) - 2 * BORDER_PX) / FRAME_HEIGHT,
          ),
        )
      : 0;
  const scaleBottom =
    area.w && area.h
      ? Math.max(0, Math.min(MAX_SCALE, (area.w - 2 * BORDER_PX) / FRAME_WIDTH, (Math.max(0, area.h - FOOTER_H - FOOTER_GAP) - 2 * BORDER_PX) / FRAME_HEIGHT))
      : 0;
  const useSideFooter = hasFooter && scaleSide >= scaleBottom;
  const scale = hasFooter
    ? useSideFooter
      ? scaleSide
      : scaleBottom
    : area.w && area.h
      ? Math.max(0, Math.min(MAX_SCALE, (area.w - 2 * BORDER_PX) / FRAME_WIDTH, (area.h - 2 * BORDER_PX) / FRAME_HEIGHT))
      : 0;
  const frameW = Math.round(FRAME_WIDTH * scale + 2 * BORDER_PX);
  const frameH = Math.round(FRAME_HEIGHT * scale + 2 * BORDER_PX);
  const frameLeft = Math.max(0, Math.round((area.w - frameW) / 2));
  const showOkBorder = locked && feedback?.tone === "done";

  const frameRightSpace = area.w - (frameLeft + frameW);
  const stackSideButtons = useSideFooter && Boolean(help || (skip && actions)) && frameRightSpace < 410;
  const helpStyle: CSSProperties = {
    width: frameRightSpace >= HELP_MIN_PX + 12 ? Math.min(HELP_MAX_PX, frameRightSpace - 12) : Math.min(HELP_MAX_PX, frameW),
    right: 0,
    bottom: stackSideButtons ? 2 * FOOTER_H + 22 : FOOTER_H + 12,
  };

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-canvas px-4 pt-3 pb-4 sm:px-6">
      <header className="relative shrink-0">
        <div className="pointer-events-none flex items-start justify-between gap-4 lg:absolute lg:inset-x-0 lg:top-0">
          <div className="pointer-events-auto">
            <BrandMark />
          </div>
          <div className="pointer-events-auto">{!hideLeave && <LeaveForm />}</div>
        </div>

        <section
          aria-label="Úkol"
          style={{ width: scale ? frameW : undefined }}
          className="relative mx-auto mt-2 w-full max-w-full overflow-hidden rounded-2xl border border-line bg-surface px-5 py-2 shadow-[0_2px_10px_rgba(29,29,31,0.04)] lg:mt-0 lg:max-w-[calc(100%-28rem)] tall:py-2.5"
        >
          <div className={`text-center transition-opacity ${feedback ? "opacity-0" : ""}`}>
            <h1 className="text-lg leading-snug font-semibold tracking-tight text-ink text-balance sm:text-xl tall:text-[1.45rem]">
              {title}
            </h1>
            {hint && <p className="mt-0.5 text-base leading-snug text-ink-muted">{hint}</p>}
          </div>
          {feedback && (
            <p
              role="status"
              className={`os-pop-in absolute inset-0 flex items-center justify-center gap-2.5 px-6 text-lg font-semibold sm:text-xl ${
                feedback.tone === "done" ? "bg-ok-soft text-ok" : "bg-accent-soft text-accent-strong"
              }`}
            >
              <FeedbackIcon tone={feedback.tone} />
              {feedback.text}
            </p>
          )}
        </section>
      </header>

      <div ref={areaRef} className="relative mt-3.5 min-h-0 flex-1">
        {children && (
          <div
            inert={locked}
            style={{
              width: frameW,
              height: frameH,
              left: frameLeft,
              visibility: scale ? "visible" : "hidden",
            }}
            className={`absolute top-0 overflow-hidden rounded-2xl border bg-surface transition-[border-color,box-shadow] duration-200 ${
              showOkBorder
                ? "border-ok ring-2 ring-ok/25 shadow-[0_12px_32px_-8px_rgba(30,107,67,0.18)]"
                : "border-ink/12 shadow-[0_12px_32px_-8px_rgba(29,29,31,0.10),0_2px_6px_rgba(29,29,31,0.04)]"
            }`}
          >
            {typeof children === "function" ? (
              children(scale || 1)
            ) : (
              <div className="flex size-full items-center justify-center p-6">{children}</div>
            )}
          </div>
        )}

        {help?.open && scale > 0 && <HintCard text={help.text} style={helpStyle} />}

        {hasFooter && scale > 0 && (
          <div
            style={useSideFooter ? undefined : { height: FOOTER_H }}
            className={`absolute right-0 bottom-0 z-20 flex ${
              stackSideButtons
                ? "flex-col items-end gap-2.5"
                : useSideFooter
                  ? "flex-row items-center justify-end gap-3"
                  : "inset-x-0 items-center justify-end gap-3"
            }`}
          >
            {stackSideButtons ? (
              <>
                {actions}
                {help && <HelpButton help={help} disabled={locked} />}
                {help && <SkipButton onClick={help.onSkip} disabled={locked} label="Přeskočit krok" />}
                {!help && skip && <SkipButton onClick={skip.onSkip} disabled={locked} />}
              </>
            ) : (
              <>
                {help && (
                  <>
                    <HelpButton help={help} disabled={locked} />
                    <SkipButton onClick={help.onSkip} disabled={locked} label="Přeskočit krok" />
                  </>
                )}
                {!help && skip && <SkipButton onClick={skip.onSkip} disabled={locked} />}
                {actions}
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function FeedbackIcon({ tone }: { tone: "done" | "neutral" }) {
  if (tone === "done") {
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12.5 2.5 2.5 4.5-5" />
      </svg>
    );
  }
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12h7" />
      <path d="m12.5 9 3 3-3 3" />
    </svg>
  );
}

function HelpButton({ help, disabled }: { help: NonNullable<StageLayoutProps["help"]>; disabled: boolean }) {
  const highlighted = help.offered && !help.open;
  return (
    <button
      type="button"
      onClick={help.onOpen}
      disabled={disabled}
      aria-expanded={help.open}
      className={`inline-flex min-h-14 items-center gap-2.5 rounded-2xl border px-5 text-lg font-semibold transition-all duration-300 active:scale-[0.98] disabled:opacity-50 ${
        highlighted
          ? "max-w-[245px] border-attention bg-attention-soft text-left leading-snug text-attention shadow-[0_6px_20px_rgba(138,75,15,0.22)] hover:brightness-95"
          : help.open
            ? "border-attention/60 bg-attention-soft text-attention"
            : "border-attention/40 bg-attention-soft/75 text-attention shadow-[0_1px_2px_rgba(29,29,31,0.04)] hover:border-attention hover:bg-attention-soft"
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2Z" />
      </svg>
      <span>{highlighted ? "Klikněte sem pro nápovědu" : "Nápověda"}</span>
    </button>
  );
}

function SkipButton({
  onClick,
  disabled,
  label = "Přeskočit úkol",
}: {
  onClick: () => void;
  disabled: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl border border-accent/35 bg-surface px-6 text-lg font-semibold text-accent-strong shadow-[0_2px_8px_rgba(14,110,103,0.08)] transition-all hover:border-accent hover:bg-accent-soft active:scale-[0.98] disabled:opacity-40"
    >
      {label}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    </button>
  );
}

/** Opened help popover. Takes the focus and is announced as a status region. */
function HintCard({ text, style }: { text: string; style: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div
      style={style}
      className="os-pop-in absolute z-30 overflow-hidden rounded-2xl border border-attention/40 bg-surface shadow-[0_16px_40px_rgba(29,29,31,0.14)]"
    >
      <div className="border-b border-attention/15 bg-attention-soft px-4 py-2 text-sm font-semibold text-attention">
        Nápověda
      </div>
      <div className="p-4">
        <div ref={ref} tabIndex={-1} role="status" className="text-base leading-relaxed text-ink outline-none">
          <p>{text}</p>
        </div>
      </div>
    </div>
  );
}

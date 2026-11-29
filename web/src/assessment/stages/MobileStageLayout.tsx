"use client";
// Phone layout for Stage 1 and round tests (plans/round-tests/02-shell.md §5.2):
// fills its parent (h-dvh in /assessment, fixed phone box in dev), never scrolls the page itself.
import { useEffect, useRef, type ReactNode } from "react";
import { BrandMark, LeaveForm } from "@/components/top-bar";
import { Button } from "@/components/ui";
import type { ProgressInfo } from "./StageLayout";

export interface MobileStageLayoutProps {
  progress: ProgressInfo;
  title: string;
  hint?: string;
  feedback?: { text: string; tone: "done" | "neutral" };
  help?: {
    text: string;
    offered: boolean;
    open: boolean;
    active?: boolean;
    onOpen: () => void;
    onClose?: () => void;
    onSkip: () => void;
  };
  /** Round tests: "Přeskočit úkol" for someone who is lost. Ends the task as not done. */
  skip?: { onSkip: () => void };
  locked?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
  /** Admin test lab: no participant session there, so the participant's "Odejít" is left out. */
  hideLeave?: boolean;
}

/** Titles longer than this (characters) use 18 px instead of 20 px. */
const LONG_TITLE = 64;

export function MobileStageLayout({
  title,
  hint,
  feedback,
  help,
  skip,
  locked = false,
  actions,
  children,
  hideLeave = false,
}: MobileStageLayoutProps) {
  const showOkBorder = locked && feedback?.tone === "done";
  return (
    <main className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-canvas">
      <header className="flex min-h-12 shrink-0 items-center justify-between gap-2 px-3 pt-2 pb-1.5">
        <BrandMark small />
        {!hideLeave && <LeaveForm small />}
      </header>

      <section
        aria-label="Úkol"
        className="relative mx-3 mb-2 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface px-4 py-2.5 shadow-[0_2px_8px_rgba(29,29,31,0.04)]"
      >
        <div className={`text-center transition-opacity ${feedback ? "opacity-0" : ""}`}>
          {/* Never clamp: the whole assignment must stay readable. Long ones get 18 px (still the base
              size) so they fit in about three lines even on a 320 px phone; the card grows if not. */}
          <h1
            className={`${title.length > LONG_TITLE ? "text-lg" : "text-xl"} leading-snug font-semibold tracking-tight text-ink text-balance`}
          >
            {title}
          </h1>
          {hint && <p className="mt-0.5 text-sm leading-snug text-ink-muted">{hint}</p>}
        </div>
        {feedback && (
          <p
            role="status"
            className={`os-pop-in absolute inset-0 flex items-center justify-center gap-2 px-4 text-base font-semibold ${
              feedback.tone === "done" ? "bg-ok-soft text-ok" : "bg-accent-soft text-accent-strong"
            }`}
          >
            {feedback.tone === "done" ? (
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="m8.5 12.5 2.5 2.5 4.5-5" />
              </svg>
            ) : (
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M8.5 12h7" />
                <path d="m12.5 9 3 3-3 3" />
              </svg>
            )}
            {feedback.text}
          </p>
        )}
      </section>

      <div
        className={`relative min-h-0 flex-1 overflow-hidden border-y bg-surface transition-colors ${
          showOkBorder ? "border-ok" : "border-ink/12"
        }`}
      >
        <div inert={locked} className="size-full overflow-hidden">
          {children}
        </div>
        {help?.open && (
          <MobileHelpSheet text={help.text} disabled={locked} onClose={help.onClose ?? (() => {})} />
        )}
      </div>

      {(help || skip || actions) && (
        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-surface/95 px-3 pt-2 pb-[max(12px,env(safe-area-inset-bottom))]">
          {help && (
            <>
              <button
                type="button"
                onClick={help.onOpen}
                disabled={locked}
                className={`inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl border border-attention/50 bg-attention-soft px-3.5 text-base font-semibold text-attention transition-all active:scale-[0.98] disabled:opacity-50 ${
                  actions ? "shrink-0" : "ml-auto"
                } ${help.offered && !help.active && !help.open ? "border-attention shadow-[0_6px_20px_rgba(138,75,15,0.25)]" : ""}`}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="hidden size-5 shrink-0 min-[360px]:block"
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
                <span>{help.offered && !help.active && !help.open ? "Poradit?" : "Nápověda"}</span>
              </button>
              <button
                type="button"
                onClick={help.onSkip}
                disabled={locked}
                className="inline-flex min-h-13 shrink-0 items-center justify-center gap-2 rounded-2xl border border-accent/35 bg-surface px-3.5 text-base font-semibold text-accent-strong shadow-[0_2px_8px_rgba(14,110,103,0.08)] transition-all hover:border-accent hover:bg-accent-soft active:scale-[0.98] disabled:opacity-40"
              >
                Přeskočit krok
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="size-4 shrink-0"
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
            </>
          )}
          {!help && skip && (
            <button
              type="button"
              onClick={skip.onSkip}
              disabled={locked}
              className={`inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl border border-accent/35 bg-surface px-5 text-lg font-semibold text-accent-strong shadow-[0_2px_8px_rgba(14,110,103,0.08)] transition-all hover:border-accent hover:bg-accent-soft active:scale-[0.98] disabled:opacity-40 ${
                actions ? "shrink-0" : "ml-auto"
              }`}
            >
              Přeskočit úkol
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
          )}
          {actions && <div className="flex min-w-0 flex-1">{actions}</div>}
        </footer>
      )}
    </main>
  );
}

/** Bottom help sheet inside the app area: no dark backdrop so highlights stay visible behind it. */
function MobileHelpSheet({
  text,
  disabled,
  onClose,
}: {
  text: string;
  disabled: boolean;
  onClose: () => void;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    sheetRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      ref={sheetRef}
      tabIndex={-1}
      role="dialog"
      aria-label="Nápověda"
      className="os-sheet-in absolute inset-x-0 bottom-0 z-30 flex max-h-[58%] flex-col overflow-hidden rounded-t-[24px] border-t border-attention/40 bg-surface shadow-[0_-12px_36px_rgba(29,29,31,0.16)] outline-none"
    >
      <div className="shrink-0 border-b border-attention/15 bg-attention-soft px-4 pt-2 pb-2">
        <div aria-hidden className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-attention/35" />
        <p className="text-center text-sm font-semibold text-attention">Nápověda</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3">
        <div className="text-lg leading-snug text-ink">
          <p>{text}</p>
        </div>
      </div>
      <div className="mt-3 flex shrink-0 px-4 pb-4">
        <Button type="button" onClick={onClose} disabled={disabled} className="min-h-12 w-full rounded-xl">
          Rozumím
        </Button>
      </div>
    </div>
  );
}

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
  /** Round tests: "Další úkol" for someone who is lost. Ends the task as not done. */
  skip?: { onSkip: () => void };
  locked?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
  /** Admin test lab: no participant session there, so the participant's "Odejít" is left out. */
  hideLeave?: boolean;
}

export function MobileStageLayout({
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
}: MobileStageLayoutProps) {
  const showOkBorder = locked && feedback?.tone === "done";
  return (
    <main className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface">
      <header className="flex min-h-12 shrink-0 items-center justify-between gap-2 px-3 pt-2 pb-1">
        <BrandMark small />
        <MobileProgress progress={progress} />
        {!hideLeave && <LeaveForm small />}
      </header>

      <section aria-label="Úkol" className="mx-3 mb-2 shrink-0 rounded-2xl bg-accent-soft px-4 py-2.5 text-center">
        <h1 className="line-clamp-3 text-lg leading-snug font-semibold tracking-tight text-balance">{title}</h1>
        <div className="relative mt-1 min-h-6 text-sm leading-snug">
          <p className={`text-ink-muted ${feedback ? "invisible" : ""}`}>{hint ?? " "}</p>
          {feedback && (
            <p
              role="status"
              className={`os-pop-in flex items-center justify-center font-semibold ${
                feedback.tone === "done" ? "text-ok" : "text-ink-muted"
              }`}
            >
              {feedback.tone === "done" ? `✓ ${feedback.text}` : feedback.text}
            </p>
          )}
        </div>
      </section>

      <div
        className={`relative min-h-0 flex-1 overflow-hidden border-y-2 bg-white transition-colors ${
          showOkBorder ? "border-ok" : "border-line-strong"
        }`}
      >
        <div inert={locked} className="size-full overflow-hidden">
          {children}
        </div>
        {help?.open && (
          <MobileHelpSheet
            text={help.text}
            disabled={locked}
            onClose={help.onClose ?? (() => {})}
            onSkip={help.onSkip}
          />
        )}
      </div>

      {(help || skip || actions) && (
        <footer className="flex shrink-0 items-center gap-3 px-3 pt-2 pb-[max(12px,env(safe-area-inset-bottom))]">
          {help && (
            <button
              type="button"
              onClick={help.onOpen}
              disabled={locked}
              className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-attention bg-attention-soft px-4 text-base font-semibold text-attention transition-shadow disabled:opacity-60 ${
                actions ? "shrink-0" : "flex-1"
              } ${help.offered && !help.active && !help.open ? "shadow-[0_6px_22px_rgba(138,75,15,0.28)]" : ""}`}
            >
              <span className="px-1">{help.offered && !help.active && !help.open ? "Poradit?" : "Nápověda"}</span>
            </button>
          )}
          {!help && skip && (
            <Button
              type="button"
              variant="secondary"
              onClick={skip.onSkip}
              disabled={locked}
              className={`min-h-14 px-4 ${actions ? "shrink-0" : "flex-1"}`}
            >
              Další úkol
            </Button>
          )}
          {actions && <div className="flex min-w-0 flex-1">{actions}</div>}
        </footer>
      )}
    </main>
  );
}

function MobileProgress({ progress }: { progress: ProgressInfo }) {
  if (progress.kind === "rounds") {
    return (
      <div className="pointer-events-none flex flex-col items-center gap-1 select-none">
        <div
          role="progressbar"
          aria-label="Postup"
          aria-valuemin={1}
          aria-valuemax={4}
          aria-valuenow={progress.round}
          aria-valuetext={`Kolo ${progress.round} ze 4, úkol ${progress.task}`}
          className="flex w-16 gap-1"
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
        <span aria-hidden className="text-xs text-ink-muted">
          Kolo {progress.round} · úkol {progress.task}
        </span>
      </div>
    );
  }
  const { step, total } = progress;
  return (
    <div className="pointer-events-none flex flex-col items-center gap-1 select-none">
      <div
        role="progressbar"
        aria-label="Postup"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={`Hotovo ${step} z ${total}`}
        className="flex w-16 gap-1"
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} aria-hidden className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-line-strong" : "bg-line"}`} />
        ))}
      </div>
      <span aria-hidden className="text-xs text-ink-muted">
        {Math.min(step + 1, total)} / {total}
      </span>
    </div>
  );
}

/** Bottom help sheet inside the app area: no dark backdrop so highlights stay visible behind it. */
function MobileHelpSheet({
  text,
  disabled,
  onClose,
  onSkip,
}: {
  text: string;
  disabled: boolean;
  onClose: () => void;
  onSkip: () => void;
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
      className="os-sheet-in absolute inset-x-0 bottom-0 z-30 flex max-h-[55%] flex-col rounded-t-[24px] border-t-2 border-attention bg-attention-soft px-4 pt-2 pb-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] outline-none"
    >
      <div aria-hidden className="mx-auto mb-2 h-1 w-10 shrink-0 rounded-full bg-attention/40" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="text-lg leading-snug text-ink">
          <p>{text}</p>
        </div>
      </div>
      <div className="mt-3 flex shrink-0 gap-2">
        <Button type="button" onClick={onClose} disabled={disabled} className="min-h-12 flex-1">
          Rozumím
        </Button>
        <Button type="button" variant="secondary" onClick={onSkip} disabled={disabled} className="min-h-12 flex-1">
          Přeskočit krok
        </Button>
      </div>
    </div>
  );
}

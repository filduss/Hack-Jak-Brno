"use client";
// Phone layout for Stage 1 and round tests (plans/round-tests/02-shell.md §5.2):
// fills its parent (h-dvh in /assessment, fixed phone box in dev), never scrolls the page itself.
import { useEffect, useRef, type ReactNode } from "react";
import { BrandMark, LeaveForm } from "@/components/top-bar";
import { Button } from "@/components/ui";
import { RetryIcon, type ProgressInfo } from "./StageLayout";

export interface MobileStageLayoutProps {
  progress: ProgressInfo;
  title: string;
  hint?: string;
  note?: { text: string; n: number };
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
  locked?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
}

export function MobileStageLayout({
  progress,
  title,
  hint,
  note,
  feedback,
  help,
  locked = false,
  actions,
  children,
}: MobileStageLayoutProps) {
  const showOkBorder = locked && feedback?.tone === "done";
  return (
    <main className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface">
      <header className="flex min-h-12 shrink-0 items-center justify-between gap-2 px-3 pt-2 pb-1">
        <BrandMark small />
        <MobileProgress progress={progress} />
        <LeaveForm small />
      </header>

      <section aria-label="Úkol" className="mx-3 mb-2 shrink-0 rounded-2xl bg-accent-soft px-4 py-2.5 text-center">
        <h1 className="line-clamp-3 text-lg leading-snug font-semibold tracking-tight text-balance">{title}</h1>
        <div className="relative mt-1 min-h-6 text-sm leading-snug">
          <p className={`text-ink-muted ${feedback || note ? "invisible" : ""}`}>{hint ?? " "}</p>
          {!feedback && note && (
            <p key={note.n} role="status" className="flex items-center justify-center gap-1.5 font-medium text-ink">
              <RetryIcon />
              <span>{note.text}</span>
            </p>
          )}
          {feedback && (
            <p
              role="status"
              className={`flex items-center justify-center font-semibold ${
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

      {(help || actions) && (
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
              <BulbIcon />
              <span>{help.offered && !help.active && !help.open ? "Poradit?" : "Nápověda"}</span>
            </button>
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
      className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:starting:translate-y-4 absolute inset-x-0 bottom-0 z-30 flex max-h-[55%] flex-col rounded-t-2xl border-t-2 border-attention bg-attention-soft px-4 pt-2 pb-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] outline-none"
    >
      <div aria-hidden className="mx-auto mb-2 h-1 w-10 shrink-0 rounded-full bg-attention/40" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex gap-2.5 text-lg leading-snug text-ink">
          <span className="mt-0.5 shrink-0 text-attention">
            <BulbIcon />
          </span>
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

function BulbIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />
    </svg>
  );
}

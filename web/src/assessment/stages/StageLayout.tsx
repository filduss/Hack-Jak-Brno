// The one page structure of every Stage and Step, in three clearly separate zones:
//   1. progress: small, grey, purely informational (recedes, nothing to click)
//   2. assignment ("Úkol"): a tinted panel, centred at the top, says what to do
//   3. task: a white bordered card, centred below, where the user acts
// After a Step's timeout a help banner fades in, fixed at the bottom. Its space (pb-32) is always
// reserved, so it appearing never moves or covers anything.
// The page fits the screen: it never scrolls.
import type { ReactNode } from "react";
import { Button } from "@/components/ui";

interface StageLayoutProps {
  /** Steps completed so far (0..total). */
  step: number;
  total: number;
  title: string;
  hint?: string;
  /** Shown in the assignment panel once the task is done (e.g. "Výborně"). */
  feedback?: string;
  /** Help banner at the bottom of the screen (fades in after the Step's timeout), with a skip. */
  help?: { text: string; onSkip: () => void };
  /** While true the task stays visible (the user sees the result) but can't be changed. */
  locked?: boolean;
  children?: ReactNode;
}

export function StageLayout({ step, total, title, hint, feedback, help, locked = false, children }: StageLayoutProps) {
  return (
    <main className="flex w-full flex-1 flex-col items-center bg-surface px-5 pt-3 pb-32 sm:px-8">
      <div className="pointer-events-none flex items-center gap-3 select-none">
        <div
          role="progressbar"
          aria-label="Postup"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={step}
          aria-valuetext={`Hotovo ${step} z ${total}`}
          className="flex w-40 gap-1"
        >
          {Array.from({ length: total }, (_, i) => (
            <span key={i} aria-hidden className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-line-strong" : "bg-line"}`} />
          ))}
        </div>
        <span aria-hidden className="text-sm text-ink-muted">
          {Math.min(step + 1, total)} / {total}
        </span>
      </div>

      <section aria-label="Úkol" className="mt-5 w-full max-w-3xl rounded-3xl bg-accent-soft px-6 py-5 text-center sm:px-10">
        <p className="text-base font-semibold tracking-wide text-accent uppercase">Úkol</p>
        <h1 className="mt-1 text-[1.9rem] leading-tight font-semibold tracking-tight sm:text-[2.2rem]">{title}</h1>
        {/* Hint and feedback share one slot that always keeps its height (one line even without
            a hint): feedback is laid over the hidden hint, so finishing a task moves nothing. */}
        <div className="relative mt-2 text-xl">
          <p className={`text-ink-muted ${feedback ? "invisible" : ""}`}>{hint ?? " "}</p>
          {feedback && (
            <p role="status" className="absolute inset-0 flex items-center justify-center font-semibold text-ok">
              ✓ {feedback}
            </p>
          )}
        </div>
      </section>

      <div className="flex w-full flex-1 items-center justify-center pt-6">
        {children && (
          <div
            inert={locked}
            className={`flex h-80 w-full max-w-3xl items-center justify-center rounded-3xl border-2 bg-surface px-8 shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-colors sm:px-16 ${
              locked ? "border-ok" : "border-line"
            }`}
          >
            {children}
          </div>
        )}
      </div>
      {help && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-5 sm:px-8">
          <div
            role="status"
            className="pointer-events-auto flex w-full max-w-3xl flex-col items-center gap-3 rounded-3xl border-2 border-line bg-canvas px-6 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-opacity duration-[1500ms] ease-out sm:flex-row starting:opacity-0"
          >
            <p className="flex-1 text-lg">
              <span aria-hidden>💡 </span>
              {help.text}
            </p>
            <Button variant="secondary" onClick={help.onSkip} className="shrink-0 sm:w-auto">
              Přeskočit krok
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

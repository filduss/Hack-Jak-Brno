"use client";
// Hosts one test in StageLayout (desktop) or MobileStageLayout (mobile). Grading since 2026-11-28
// (docs/notes/2026-11-28-2124-honza-one-try-no-points.md): one try, no points, no time limit, no help.
//   - complete(): the test submits its answer; the shell judges the last report (solved / wrong / critical);
//   - fail(action): a marked wrong button (definition.wrongActions) ends the test at once, silently;
//   - "Další úkol" skips immediately (not done);
//   - every end looks the same ("Pokračujeme dalším úkolem"), so nobody can tell pass from fail here;
//   - a pausable active-time clock still measures duration (stored for task tuning, decides nothing).
import { useCallback, useEffect, useRef, useState } from "react";
import { FRAME_HEIGHT, FRAME_WIDTH, RESULT_PAUSE_MS } from "../config";
import { activeMs, pauseClock, resumeClock, startClock, type Clock } from "../engine/clock";
import { judge, outcomeOf, type EndReason } from "../engine/outcome";
import { clamp01 } from "../engine/random";
import { FrameScaleContext } from "../mock-os/frame-context";
import { MobileStageLayout } from "../stages/MobileStageLayout";
import { StageLayout, type ProgressInfo } from "../stages/StageLayout";
import type { Layout, Role, TestDefinition, TestReport, TestResult } from "../test-types";
import { useLandscape } from "./layout-mode";
import { testTexts } from "./texts";

interface TestFrameProps {
  definition: TestDefinition;
  variant: number;
  role: Role;
  layout?: Layout;
  /** Dev sandbox previews portrait phone boxes on a landscape desktop monitor. */
  disableLandscapeCheck?: boolean;
  onFinish: (result: TestResult) => void;
  /** Progress shown in the corner. Rounds: { kind: "rounds", round, task }. */
  progress?: ProgressInfo;
  /** Admin test lab: hide the participant's "Odejít" (it would end a participant session). */
  hideLeave?: boolean;
}

/** The same calm line after every end, solved or not. */
const END_FEEDBACK = { text: "Pokračujeme dalším úkolem", tone: "neutral" as const };

export function TestFrame({
  definition,
  variant,
  role,
  layout = "desktop",
  disableLandscapeCheck = false,
  onFinish,
  progress = { kind: "steps", step: 0, total: 1 },
  hideLeave = false,
}: TestFrameProps) {
  const startedAtIso = useRef("");
  const clock = useRef<Clock>(startClock(0));
  const finished = useRef(false);
  const evaluating = useRef(false);
  const lastReport = useRef<TestReport>({ score: 0, details: {} });
  const interactions = useRef(0);
  const finishTimer = useRef<number | null>(null);
  const evalTimer = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);

  const [ended, setEnded] = useState<EndReason | null>(null);

  const landscape = useLandscape();
  const rotated = layout === "mobile" && !disableLandscapeCheck && landscape;

  const frameRef = useRef<HTMLDivElement | null>(null);
  const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);
  const setFrame = useCallback((el: HTMLDivElement | null) => {
    frameRef.current = el;
    setFrameEl(el);
  }, []);

  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  const hasMobile = layout === "mobile" && !!definition.mobile;
  const effectiveLayout: Layout = hasMobile ? "mobile" : "desktop";
  const texts = testTexts(definition, variant, role, effectiveLayout);

  useEffect(() => {
    if (layout === "mobile" && !definition.mobile && process.env.NODE_ENV === "development") {
      console.warn(`Test ${definition.id} has no mobile version yet; falling back to scaled desktop layout.`);
    }
  }, [layout, definition.id, definition.mobile]);

  const finish = useCallback(
    (reason: EndReason, atMs: number, wrongAction: string | null = null) => {
      if (finished.current) return;
      finished.current = true;
      const r = lastReport.current;
      const result: TestResult = {
        testId: definition.id,
        area: definition.area,
        level: definition.level,
        competences: definition.competences,
        variant,
        role,
        layout: effectiveLayout,
        rawScore: wrongAction ? 0 : clamp01(r.score),
        endReason: reason,
        wrongAction,
        outcome: outcomeOf(reason),
        criticalError: reason === "critical",
        durationMs: Math.round(atMs),
        skipped: reason === "skipped",
        interactionCount: interactions.current,
        startedAt: startedAtIso.current,
        details: wrongAction ? { ...r.details, wrongAction } : r.details,
      };
      if (reason === "skipped") {
        onFinishRef.current(result);
        return;
      }
      setEnded(reason);
      finishTimer.current = window.setTimeout(() => onFinishRef.current(result), RESULT_PAUSE_MS);
    },
    [definition, variant, role, effectiveLayout],
  );

  // Clock. Strict-Mode remount resets everything cleanly.
  useEffect(() => {
    finished.current = false;
    evaluating.current = false;
    const now = performance.now();
    clock.current = document.hidden || rotated ? pauseClock(startClock(now), now) : startClock(now);
    startedAtIso.current = new Date().toISOString();
    return () => {
      if (finishTimer.current !== null) window.clearTimeout(finishTimer.current);
      if (evalTimer.current !== null) window.clearTimeout(evalTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rotated is synced by the pause effect below
  }, [finish]);

  // Pause active time while the tab is hidden or the mobile rotate overlay is showing.
  useEffect(() => {
    const syncPause = () => {
      const now = performance.now();
      clock.current = document.hidden || rotated ? pauseClock(clock.current, now) : resumeClock(clock.current, now);
    };
    syncPause();
    document.addEventListener("visibilitychange", syncPause);
    return () => document.removeEventListener("visibilitychange", syncPause);
  }, [rotated]);

  const now = () => activeMs(clock.current, performance.now());

  const report = useCallback((r: TestReport) => {
    if (finished.current) return;
    lastReport.current = r;
  }, []);

  // Tests call complete() in the same handler that updates their state, before their report() effect
  // runs. Judge one tick later so lastReport reflects the latest state.
  const complete = useCallback(() => {
    if (finished.current || evaluating.current) return;
    const at = activeMs(clock.current, performance.now());
    evaluating.current = true;
    evalTimer.current = window.setTimeout(() => {
      evaluating.current = false;
      if (finished.current) return;
      finish(judge(lastReport.current), at);
    }, 60);
  }, [finish]);

  const fail = useCallback(
    (action: string) => {
      if (finished.current) return;
      if (process.env.NODE_ENV === "development" && !(action in definition.wrongActions)) {
        console.warn(`Test ${definition.id}: fail("${action}") is not listed in wrongActions.`);
      }
      finish("wrong", activeMs(clock.current, performance.now()), action);
    },
    [finish, definition.id, definition.wrongActions],
  );

  const skip = { onSkip: () => finish("skipped", now()) };

  // Keyboard users start inside the frame.
  useEffect(() => {
    frameRef.current?.focus({ preventScroll: true });
  }, []);

  const feedback = ended ? END_FEEDBACK : undefined;
  const locked = ended !== null;

  const Test = hasMobile ? definition.mobile!.component : definition.component;
  const testEl = (
    <Test
      layout={effectiveLayout}
      variant={variant}
      role={role}
      report={report}
      complete={complete}
      fail={fail}
      disabled={locked}
    />
  );

  return (
    <>
      {hasMobile ? (
        <MobileStageLayout
          progress={progress}
          title={texts.instruction}
          hint={texts.hint}
          feedback={feedback}
          skip={skip}
          locked={locked}
          hideLeave={hideLeave}
          actions={
            definition.completion === "button" && (
              <HotovoButton onClick={complete} disabled={locked} className="min-h-14 w-full px-4" />
            )
          }
        >
          <FrameScaleContext.Provider value={{ scale: 1, frameRef, frame: frameEl }}>
            <div
              ref={setFrame}
              data-test-frame
              tabIndex={-1}
              onPointerDownCapture={() => !finished.current && interactions.current++}
              onKeyDownCapture={() => !finished.current && interactions.current++}
              className="relative size-full overflow-hidden bg-white text-slate-900 outline-none select-none"
            >
              {testEl}
            </div>
          </FrameScaleContext.Provider>
        </MobileStageLayout>
      ) : (
        <StageLayout
          progress={progress}
          title={texts.instruction}
          hint={texts.hint}
          feedback={feedback}
          skip={skip}
          locked={locked}
          hideLeave={hideLeave}
          actions={definition.completion === "button" && <HotovoButton onClick={complete} disabled={locked} />}
        >
          {(scale) => (
            <FrameScaleContext.Provider value={{ scale, frameRef, frame: frameEl }}>
              <div
                ref={setFrame}
                data-test-frame
                tabIndex={-1}
                onPointerDownCapture={() => !finished.current && interactions.current++}
                onKeyDownCapture={() => !finished.current && interactions.current++}
                style={{ width: FRAME_WIDTH, height: FRAME_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }}
                className="absolute top-0 left-0 overflow-hidden bg-white text-slate-900 outline-none select-none"
              >
                {testEl}
              </div>
            </FrameScaleContext.Provider>
          )}
        </StageLayout>
      )}
      {rotated && <RotateOverlay />}
    </>
  );
}

function RotateOverlay() {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Otočte telefon na výšku"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-surface px-6 text-center"
    >
      <svg aria-hidden viewBox="0 0 64 64" className="size-16 text-accent" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <rect x="20" y="10" width="24" height="44" rx="4" />
        <line x1="29" y1="48" x2="35" y2="48" />
        <path d="M10 28a18 18 0 0 1 6-13" />
        <path d="M12 15h4v4" />
      </svg>
      <h2 className="text-2xl font-semibold text-ink">Otočte prosím telefon na výšku</h2>
      <p className="text-lg text-ink-muted">Úkol počká.</p>
    </div>
  );
}

export function HotovoButton({ onClick, disabled, className = "" }: { onClick: () => void; disabled: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-accent px-8 text-lg font-semibold text-white shadow-[0_2px_8px_rgba(14,110,103,0.24)] transition-all hover:bg-accent-strong active:scale-[0.98] disabled:opacity-40 ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 13l4 4L19 7" />
      </svg>
      Hotovo
    </button>
  );
}

"use client";
// Hosts exactly one test in the Stage UI (StageLayout, see src/assessment/stages): the instruction
// in the "Úkol" bar, the mock PC scaled into the task frame, interaction counting and the
// conversion of the last TestReport into a TestResult (plans/tests/shared/shell.md §1).
// Nothing ends a test by itself (no time limit). The "Nápověda" button is always there and
// expands after definition.helpAfterMs; only when the person clicks it does the help text show, with the test's in-frame
// highlights (helpActive), and only then does help count as used. "Přeskočit krok" finishes the
// test as skipped (= fail) and moves on at once. A finished test stays on screen, locked, for
// RESULT_PAUSE_MS with a neutral "Hotovo".
import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_PASS_TIME_MS, FRAME_HEIGHT, FRAME_WIDTH, RESULT_PAUSE_MS } from "../config";
import { classifyOutcome, effectiveScore } from "../engine/outcome";
import { clamp01 } from "../engine/random";
import { FrameScaleContext } from "../mock-os/frame-context";
import { StageLayout } from "../stages/StageLayout";
import type { Role, TestDefinition, TestReport, TestResult } from "../test-types";

interface TestFrameProps {
  definition: TestDefinition;
  variant: number;
  role: Role;
  onFinish: (result: TestResult) => void;
  /** Position in the current Stage, for the progress bar (step = tests finished before this one). */
  progress?: { step: number; total: number };
}

export function TestFrame({ definition, variant, role, onFinish, progress = { step: 0, total: 1 } }: TestFrameProps) {
  const startedAtIso = useRef("");
  const t0 = useRef(0);
  const lastReport = useRef<TestReport>({ score: 0, details: {} });
  const finished = useRef(false);
  const interactions = useRef(0);
  const helpAtMs = useRef<number | null>(null);
  const finishTimer = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);
  const [done, setDone] = useState(false);
  const [helpOffered, setHelpOffered] = useState(false);
  const [helpActive, setHelpActive] = useState(false);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);
  const setFrame = useCallback((el: HTMLDivElement | null) => {
    frameRef.current = el;
    setFrameEl(el);
  }, []);

  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  const finish = useCallback(
    (skipped: boolean, endAt: number = performance.now()) => {
      if (finished.current) return;
      finished.current = true;
      const durationMs = Math.round(endAt - t0.current);
      const r = lastReport.current;
      const helpUsed = helpAtMs.current !== null;
      const rawScore = clamp01(r.score);
      const score = effectiveScore(rawScore, helpUsed);
      const outcome = classifyOutcome({
        score,
        criticalError: !!r.criticalError,
        durationMs,
        skipped,
        passTimeMs: definition.passTimeMs ?? DEFAULT_PASS_TIME_MS,
        helpUsed,
      });
      const result: TestResult = {
        testId: definition.id,
        area: definition.area,
        level: definition.level,
        competences: definition.competences,
        variant,
        role,
        rawScore,
        score,
        criticalError: !!r.criticalError,
        outcome,
        durationMs,
        skipped,
        helpUsed,
        helpAtMs: helpAtMs.current,
        interactionCount: interactions.current,
        startedAt: startedAtIso.current,
        details: r.details,
      };
      if (skipped) {
        onFinishRef.current(result); // straight on, like a skipped Stage 1 Step
        return;
      }
      setDone(true); // the user sees the result of what they did for a moment
      finishTimer.current = window.setTimeout(() => onFinishRef.current(result), RESULT_PAUSE_MS);
    },
    [definition, variant, role],
  );

  // Clock and help timer. Strict Mode runs effects twice: reset the guard + clock on every (re)mount.
  useEffect(() => {
    finished.current = false;
    t0.current = performance.now();
    startedAtIso.current = new Date().toISOString();
    const t = window.setTimeout(() => !finished.current && setHelpOffered(true), definition.helpAfterMs);
    return () => {
      window.clearTimeout(t);
      if (finishTimer.current !== null) window.clearTimeout(finishTimer.current);
    };
  }, [definition.helpAfterMs]);

  const report = useCallback((r: TestReport) => {
    if (finished.current) return;
    lastReport.current = r;
  }, []);
  // Tests call complete() in the same handler that changes their state, i.e. before their
  // report() effect has run. Finish a tick later so the last report is the final one.
  const complete = useCallback(() => {
    const at = performance.now();
    window.setTimeout(() => finish(false, at), 60);
  }, [finish]);

  // The person asked for help: from now on it counts as used.
  const openHelp = useCallback(() => {
    if (finished.current || helpAtMs.current !== null) return;
    helpAtMs.current = Math.round(performance.now() - t0.current);
    setHelpActive(true);
  }, []);

  // Keyboard users start inside the frame.
  useEffect(() => {
    frameRef.current?.focus({ preventScroll: true });
  }, []);

  const Test = definition.component;

  return (
    <StageLayout
      step={done ? progress.step + 1 : progress.step}
      total={progress.total}
      title={definition.instruction(variant, role)}
      hint={definition.hint?.(variant, role)}
      feedback={done ? "Hotovo" : undefined}
      help={{ text: definition.help(variant, role), offered: helpOffered, open: helpActive, onOpen: openHelp, onSkip: () => finish(true) }}
      locked={done}
      actions={
        definition.completion === "button" && (
          <button
            type="button"
            onClick={complete}
            disabled={done}
            className="inline-flex min-h-14 items-center rounded-2xl bg-accent px-10 text-lg font-semibold text-white hover:bg-accent-strong disabled:opacity-40"
          >
            Hotovo
          </button>
        )
      }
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
            <Test variant={variant} role={role} report={report} complete={complete} disabled={done} helpActive={helpActive} />
          </div>
        </FrameScaleContext.Provider>
      )}
    </StageLayout>
  );
}

"use client";
// Hosts one test in StageLayout (plans/round-tests/02-shell.md):
//   - pausable active-time clock (pauses when the tab is hidden);
//   - hidden points rule (engine/points.ts) and fixed 39 s active-time limit;
//   - wrong tries can be retried ("reset" restarts after RETRY_PAUSE_MS; "keep" unlocks in place)
//     and show a calm one-line note;
//   - help ("Nápověda", offered after helpAfterMs) lowers hidden points once but never ends a test;
//   - "Přeskočit krok" skips immediately; critical errors end immediately with neutral feedback.
import { useCallback, useEffect, useRef, useState } from "react";
import { FRAME_HEIGHT, FRAME_WIDTH, RESULT_PAUSE_MS, RETRY_PAUSE_MS, TIME_LIMIT_MS } from "../config";
import { activeMs, pauseClock, resumeClock, startClock, type Clock } from "../engine/clock";
import { finalPoints, judgeTry, outcomeOf, type EndReason } from "../engine/outcome";
import { pointsAt } from "../engine/points";
import { clamp01 } from "../engine/random";
import { FrameScaleContext } from "../mock-os/frame-context";
import { StageLayout, type ProgressInfo } from "../stages/StageLayout";
import type { Layout, Role, TestDefinition, TestReport, TestResult } from "../test-types";
import { testTexts } from "./texts";

interface TestFrameProps {
  definition: TestDefinition;
  variant: number;
  role: Role;
  layout?: Layout;
  onFinish: (result: TestResult) => void;
  /** Progress shown in the corner. Rounds: { kind: "rounds", round, task }. */
  progress?: ProgressInfo;
  /** Dev pages only: live state for the points panel. Never passed in the real flow. */
  onDevTick?: (t: { activeMs: number; points: number; helpUsed: boolean; wrongAttempts: number }) => void;
}

export function TestFrame({
  definition,
  variant,
  role,
  layout = "desktop",
  onFinish,
  progress = { kind: "steps", step: 0, total: 1 },
  onDevTick,
}: TestFrameProps) {
  const startedAtIso = useRef("");
  const clock = useRef<Clock>(startClock(0));
  const finished = useRef(false);
  const evaluating = useRef(false);
  const lastReport = useRef<TestReport>({ score: 0, details: {} });
  const helpAtMs = useRef<number | null>(null);
  const wrongAttempts = useRef(0);
  const interactions = useRef(0);
  const finishTimer = useRef<number | null>(null);
  const retryTimer = useRef<number | null>(null);
  const evalTimer = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);
  const onDevTickRef = useRef(onDevTick);

  const [attempt, setAttempt] = useState(0);
  const [retryNote, setRetryNote] = useState<{ text: string; n: number } | null>(null);
  const [retryLocked, setRetryLocked] = useState(false);
  const [ended, setEnded] = useState<EndReason | null>(null);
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
    onDevTickRef.current = onDevTick;
  });

  const texts = testTexts(definition, variant, role, layout);

  const finish = useCallback(
    (reason: EndReason, atMs: number) => {
      if (finished.current) return;
      finished.current = true;
      if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
      const helpUsed = helpAtMs.current !== null;
      const points = finalPoints(reason, atMs, helpUsed);
      const r = lastReport.current;
      const result: TestResult = {
        testId: definition.id,
        area: definition.area,
        level: definition.level,
        competences: definition.competences,
        variant,
        role,
        layout,
        rawScore: clamp01(r.score),
        points,
        endReason: reason,
        outcome: outcomeOf(reason, points),
        criticalError: !!r.criticalError,
        durationMs: Math.round(atMs),
        skipped: reason === "skipped",
        helpUsed,
        helpAtMs: helpAtMs.current,
        wrongAttempts: wrongAttempts.current,
        interactionCount: interactions.current,
        startedAt: startedAtIso.current,
        details: r.details,
      };
      if (reason === "skipped") {
        onFinishRef.current(result);
        return;
      }
      setEnded(reason);
      finishTimer.current = window.setTimeout(() => onFinishRef.current(result), RESULT_PAUSE_MS);
    },
    [definition, variant, role, layout],
  );

  // Clock, active-time limit, and help-offer threshold. Strict-Mode remount resets everything cleanly.
  useEffect(() => {
    finished.current = false;
    evaluating.current = false;
    clock.current = document.hidden ? pauseClock(startClock(performance.now()), performance.now()) : startClock(performance.now());
    startedAtIso.current = new Date().toISOString();

    const tick = () => {
      if (finished.current) return;
      const ms = activeMs(clock.current, performance.now());
      if (ms >= definition.helpAfterMs) setHelpOffered(true);
      onDevTickRef.current?.({
        activeMs: ms,
        points: pointsAt(ms, helpAtMs.current !== null),
        helpUsed: helpAtMs.current !== null,
        wrongAttempts: wrongAttempts.current,
      });
      if (ms >= TIME_LIMIT_MS) finish("timeout", TIME_LIMIT_MS);
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(interval);
      if (finishTimer.current !== null) window.clearTimeout(finishTimer.current);
      if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
      if (evalTimer.current !== null) window.clearTimeout(evalTimer.current);
    };
  }, [definition.helpAfterMs, finish]);

  // Pause active time when the browser tab is hidden.
  useEffect(() => {
    const onVis = () => {
      const now = performance.now();
      clock.current = document.hidden ? pauseClock(clock.current, now) : resumeClock(clock.current, now);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const report = useCallback((r: TestReport) => {
    if (finished.current) return;
    lastReport.current = r;
  }, []);

  const retry = useCallback(() => {
    if (finished.current) return;
    wrongAttempts.current += 1;
    setRetryNote({ text: texts.retryText, n: wrongAttempts.current });
    if (definition.retry === "reset") {
      setRetryLocked(true);
      retryTimer.current = window.setTimeout(() => {
        if (finished.current) return;
        lastReport.current = { score: 0, details: {} };
        setAttempt((a) => a + 1);
        setRetryLocked(false);
      }, RETRY_PAUSE_MS);
    } else {
      setAttempt((a) => a + 1);
    }
  }, [definition.retry, texts.retryText]);

  // Tests call complete() in the same handler that updates their state, before their report() effect
  // runs. Judge one tick later so lastReport reflects the latest state.
  const complete = useCallback(() => {
    if (finished.current || evaluating.current) return;
    const at = activeMs(clock.current, performance.now());
    evaluating.current = true;
    evalTimer.current = window.setTimeout(() => {
      evaluating.current = false;
      if (finished.current) return;
      const verdict = judgeTry(lastReport.current);
      if (verdict === "solved") finish("solved", at);
      else if (verdict === "critical") finish("critical", at);
      else retry();
    }, 60);
  }, [finish, retry]);

  const openHelp = useCallback(() => {
    if (finished.current || helpAtMs.current !== null) return;
    helpAtMs.current = activeMs(clock.current, performance.now());
    setHelpActive(true);
  }, []);

  // Keyboard users start inside the frame.
  useEffect(() => {
    frameRef.current?.focus({ preventScroll: true });
  }, []);

  const Test = definition.component;

  return (
    <StageLayout
      progress={progress}
      title={texts.instruction}
      hint={texts.hint}
      note={retryNote ?? undefined}
      feedback={
        ended
          ? ended === "solved"
            ? { text: "Hotovo", tone: "done" }
            : { text: "Pokračujeme dalším úkolem", tone: "neutral" }
          : undefined
      }
      help={{
        text: texts.help,
        offered: helpOffered,
        open: helpActive,
        onOpen: openHelp,
        onSkip: () => finish("skipped", activeMs(clock.current, performance.now())),
      }}
      locked={ended !== null}
      actions={definition.completion === "button" && <HotovoButton onClick={complete} disabled={ended !== null || retryLocked} />}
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
            <Test
              key={definition.retry === "reset" ? attempt : 0}
              attempt={attempt}
              layout={layout}
              variant={variant}
              role={role}
              report={report}
              complete={complete}
              disabled={ended !== null || retryLocked}
              helpActive={helpActive}
            />
          </div>
        </FrameScaleContext.Provider>
      )}
    </StageLayout>
  );
}

export function HotovoButton({ onClick, disabled, className = "" }: { onClick: () => void; disabled: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-14 items-center justify-center rounded-2xl bg-accent px-10 text-lg font-semibold text-white hover:bg-accent-strong disabled:opacity-40 ${className}`}
    >
      Hotovo
    </button>
  );
}

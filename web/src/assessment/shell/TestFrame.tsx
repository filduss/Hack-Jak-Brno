"use client";
// Hosts exactly one test: timer, help button, Hotovo button, scaling, interaction counting and the
// conversion of the last TestReport into a TestResult (plans/tests/shared/shell.md §1).
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { DEFAULT_PASS_TIME_MS, FRAME_HEIGHT, FRAME_WIDTH } from "../config";
import { classifyOutcome, effectiveScore } from "../engine/outcome";
import { clamp01 } from "../engine/random";
import { FrameScaleContext } from "../mock-os/frame-context";
import type { Role, TestDefinition, TestReport, TestResult } from "../test-types";

interface TestFrameProps {
  definition: TestDefinition;
  variant: number;
  role: Role;
  onFinish: (result: TestResult) => void;
  header?: ReactNode;
}

export function TestFrame({ definition, variant, role, onFinish, header }: TestFrameProps) {
  const startedAtIso = useRef("");
  const t0 = useRef(0);
  const lastReport = useRef<TestReport>({ score: 0, details: {} });
  const finished = useRef(false);
  const interactions = useRef(0);
  const helpAtMs = useRef<number | null>(null);
  const finishTimer = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);
  const [disabled, setDisabled] = useState(false);
  const [timedOutOverlay, setTimedOutOverlay] = useState(false);
  const [helpActive, setHelpActive] = useState(false);
  const [scale, setScale] = useState(1);
  const wrapperRef = useRef<HTMLDivElement>(null);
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
    (timedOut: boolean, endAt: number = performance.now()) => {
      if (finished.current) return;
      finished.current = true;
      setDisabled(true);
      if (timedOut) setTimedOutOverlay(true);
      const durationMs = Math.round(endAt - t0.current);
      const r = lastReport.current;
      const helpUsed = helpAtMs.current !== null;
      const rawScore = clamp01(r.score);
      const score = effectiveScore(rawScore, helpUsed);
      const outcome = classifyOutcome({
        score,
        criticalError: !!r.criticalError,
        durationMs,
        timedOut,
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
        timedOut,
        helpUsed,
        helpAtMs: helpAtMs.current,
        interactionCount: interactions.current,
        startedAt: startedAtIso.current,
        details: r.details,
      };
      // let the test's own end animation show briefly
      finishTimer.current = window.setTimeout(() => onFinishRef.current(result), timedOut ? 800 : 400);
    },
    [definition, variant, role],
  );

  // Timer. Strict Mode runs effects twice: reset the guard + clock on every (re)mount.
  useEffect(() => {
    finished.current = false;
    t0.current = performance.now();
    startedAtIso.current = new Date().toISOString();
    const t = window.setTimeout(() => finish(true), definition.timeLimitMs);
    return () => {
      window.clearTimeout(t);
      if (finishTimer.current !== null && !finished.current) window.clearTimeout(finishTimer.current);
    };
  }, [definition.timeLimitMs, finish]);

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

  // Scaling
  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const measure = () => setScale(Math.min(1.25, el.clientWidth / FRAME_WIDTH) || 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keyboard users start inside the frame.
  useEffect(() => {
    frameRef.current?.focus({ preventScroll: true });
  }, []);

  const onHelp = () => {
    if (finished.current || helpActive) return;
    helpAtMs.current = Math.round(performance.now() - t0.current);
    setHelpActive(true);
  };

  const Test = definition.component;
  const noteId = `help-note-${definition.id}`;

  return (
    <div>
      {header}
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl leading-snug font-semibold">{definition.instruction(variant, role)}</h2>
        <div className="shrink-0 text-right">
          <button
            type="button"
            onClick={onHelp}
            disabled={disabled || helpActive}
            aria-describedby={noteId}
            className="inline-flex min-h-11 items-center rounded-xl border border-line-strong bg-surface px-4 text-base font-semibold hover:bg-canvas disabled:opacity-60"
          >
            {helpActive ? "💡 Nápověda zobrazena" : "💡 Pomoc"}
          </button>
          <p id={noteId} className="mt-1 text-sm text-ink-muted">
            Nápověda sníží hodnocení této úlohy.
          </p>
        </div>
      </div>
      {helpActive && (
        <div role="status" className="mt-3 rounded-xl border-2 border-amber-500 bg-amber-50 px-4 py-3 text-base">
          <span aria-hidden>💡 </span>
          {definition.help(variant, role)}
        </div>
      )}
      <div ref={wrapperRef} style={{ height: FRAME_HEIGHT * scale }} className="relative mt-4 w-full">
        <FrameScaleContext.Provider value={{ scale, frameRef, frame: frameEl }}>
          <div
            ref={setFrame}
            data-test-frame
            tabIndex={-1}
            onPointerDownCapture={() => !finished.current && interactions.current++}
            onKeyDownCapture={() => !finished.current && interactions.current++}
            style={{ width: FRAME_WIDTH, height: FRAME_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }}
            className="absolute top-0 left-0 overflow-hidden rounded-lg border border-line-strong bg-white text-slate-900 outline-none select-none"
          >
            <Test variant={variant} role={role} report={report} complete={complete} disabled={disabled} helpActive={helpActive} />
            {timedOutOverlay && (
              <div role="status" className="absolute inset-0 z-[60] flex items-center justify-center bg-black/50 text-3xl font-semibold text-white">
                Čas vypršel, jdeme dál.
              </div>
            )}
          </div>
        </FrameScaleContext.Provider>
      </div>
      {definition.completion === "button" && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={complete}
            disabled={disabled}
            className="inline-flex min-h-12 items-center rounded-2xl bg-accent px-8 text-lg font-semibold text-white hover:bg-accent-strong disabled:opacity-40"
          >
            Hotovo
          </button>
        </div>
      )}
    </div>
  );
}

"use client";
// The mother component: a small state machine that picks one test after another with the adaptive
// staircase and ends in a ResultsSummary (plans/tests/shared/shell.md §2).
// The real flow (/assessment) runs it with `skipGate` (Level 0 already ran on /check) and
// `showResults={false}` (onDone saves the run, then /results shows it from the database).
// Level 0 runs at the start of every run: no "passed" flag is kept, computers are shared.
import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_TESTS_PER_AREA, SLOW_GATE_MS, SOFT_BUDGET_MS, START_LEVEL, TRANSITION_MS } from "../config";
import { estimateArea, summarise, type StepResult } from "../engine/estimate";
import { nextLevel, shouldStopArea } from "../engine/staircase";
import { pickVariant } from "../engine/variants";
import { ALL_TESTS, findTest } from "../tests/registry";
import type { AreaId, AssessmentSummary, Level, Role, TestResult } from "../test-types";
import { AREA_NAMES, ROLE_NAMES } from "./areas";
import { ResultsSummary } from "./ResultsSummary";
import { TestFrame } from "./TestFrame";

interface RunnerProps {
  /** Preselected role; the person can still change it on the intro. */
  role?: Role;
  /** Called when "Začít" is pressed with the chosen role (the real flow stores it). An error text blocks the start. */
  onRoleChosen?: (role: Role) => Promise<string | undefined>;
  /** Level 0 already ran outside the runner (the /check step): start with area 1. */
  skipGate?: boolean;
  /** false: after the last test show "saving" instead of the summary (the caller shows results). */
  showResults?: boolean;
  onDone?: (summary: AssessmentSummary) => void;
}

type Phase =
  | { kind: "intro" }
  | { kind: "gate"; runId: string; variant: number }
  | { kind: "onboarding" }
  | { kind: "test"; area: AreaId; level: Level; testId: string; variant: number; runId: string }
  | { kind: "transition" }
  | { kind: "results"; summary: AssessmentSummary };

const AREAS: AreaId[] = [1, 2, 3, 4, 5];

let runCounter = 0;
const newRunId = () => `run-${++runCounter}`;

export function AssessmentRunner({
  role: roleProp,
  onRoleChosen,
  skipGate = false,
  showResults = true,
  onDone,
}: RunnerProps) {
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [role, setRole] = useState<Role | null>(roleProp ?? null);
  const [starting, setStarting] = useState(false);
  const [introError, setIntroError] = useState<string>();
  const attemptSeed = useRef(0); // random per attempt; set when the attempt starts (not during render)

  const results = useRef<TestResult[]>([]);
  const history = useRef<Record<AreaId, StepResult[]>>({ 1: [], 2: [], 3: [], 4: [], 5: [] });
  const used = useRef<Record<string, Set<number>>>({});
  const budgetCut = useRef<Set<AreaId>>(new Set());
  const startLevel = useRef<Level>(START_LEVEL);
  const startedAt = useRef<number | null>(null);
  const gate = useRef<AssessmentSummary["gate"]>({ shown: false, passed: null, helpUsed: false, durationMs: null });
  const timer = useRef<number | null>(null);
  const doneCalled = useRef(false);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const emitDone = useCallback(
    (summary: AssessmentSummary) => {
      if (doneCalled.current) return;
      doneCalled.current = true;
      onDone?.(summary);
    },
    [onDone],
  );

  const startArea = useCallback(
    (area: AreaId, level: Level): Phase => {
      const def = ALL_TESTS.find((t) => t.area === area && t.level === level);
      if (!def) throw new Error(`No test registered for area ${area} level ${level}`);
      const usedSet = used.current[def.id] ?? (used.current[def.id] = new Set());
      const variant = pickVariant(def.id, def.variantCount, usedSet, attemptSeed.current);
      return { kind: "test", area, level, testId: def.id, variant, runId: newRunId() };
    },
    [],
  );

  const goTo = useCallback((next: Phase) => {
    setPhase({ kind: "transition" });
    timer.current = window.setTimeout(() => setPhase(next), TRANSITION_MS);
  }, []);

  const finishAll = useCallback(() => {
    const areas = AREAS.map((a) => estimateArea(a, history.current[a], budgetCut.current.has(a)));
    const summary = summarise(areas, { results: results.current, gate: gate.current });
    setPhase({ kind: "results", summary });
    emitDone(summary);
  }, [emitDone]);

  const start = async () => {
    if (!role || starting) return;
    if (onRoleChosen) {
      setStarting(true);
      setIntroError(undefined);
      let error: string | undefined;
      try {
        error = await onRoleChosen(role);
      } catch {
        error = "Výběr se nepodařilo uložit. Zkontrolujte připojení a zkuste to znovu.";
      }
      setStarting(false);
      if (error) {
        setIntroError(error);
        return;
      }
    }
    attemptSeed.current = crypto.getRandomValues(new Uint32Array(1))[0];
    if (!skipGate) {
      gate.current = { ...gate.current, shown: true };
      setPhase({ kind: "gate", runId: newRunId(), variant: pickVariant("L0-gate", findTest("L0-gate").variantCount, new Set(), attemptSeed.current) });
    } else {
      startedAt.current = performance.now();
      startLevel.current = START_LEVEL;
      setPhase(startArea(1, START_LEVEL));
    }
  };

  const onGateFinish = (r: TestResult) => {
    const passed = r.rawScore === 1 && !r.timedOut;
    gate.current = { shown: true, passed, helpUsed: r.helpUsed, durationMs: r.durationMs };
    if (!passed) {
      setPhase({ kind: "onboarding" });
      emitDone({ areas: [], basicDigitalSkills: false, results: [], gate: gate.current });
      return;
    }
    startLevel.current = r.durationMs > SLOW_GATE_MS || r.helpUsed ? 1 : START_LEVEL;
    startedAt.current = performance.now();
    goTo(startArea(1, startLevel.current));
  };

  const onTestFinish = (r: TestResult, area: AreaId, level: Level) => {
    results.current.push(r);
    history.current[area].push({ level, outcome: r.outcome });
    (used.current[r.testId] ??= new Set()).add(r.variant);

    const elapsed = performance.now() - (startedAt.current ?? performance.now());
    const maxTests = elapsed > SOFT_BUDGET_MS ? 1 : MAX_TESTS_PER_AREA;
    const h = history.current[area];
    const stop = shouldStopArea(h, maxTests);
    if (stop && !shouldStopArea(h, MAX_TESTS_PER_AREA)) budgetCut.current.add(area);

    if (!stop) return goTo(startArea(area, nextLevel(level, r.outcome)));
    if (area === 5) {
      setPhase({ kind: "transition" });
      timer.current = window.setTimeout(finishAll, TRANSITION_MS);
      return;
    }
    goTo(startArea((area + 1) as AreaId, startLevel.current));
  };

  if (phase.kind === "intro") {
    return (
      <div className="mx-auto max-w-xl">
        <h1 className="text-[2rem] leading-tight font-semibold tracking-tight">Než začnete</h1>
        <p className="mt-3 text-lg text-ink-muted">
          Čeká vás několik krátkých úloh z práce na počítači, asi na 5 minut. Nejde o zkoušku.
        </p>
        <fieldset className="mt-8">
          <legend className="text-lg font-medium">Jaká je vaše pozice?</legend>
          <div className="mt-3 grid gap-3">
            {(Object.keys(ROLE_NAMES) as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={role === r}
                onClick={() => setRole(r)}
                className={`min-h-14 rounded-2xl border-2 px-4 text-lg font-semibold ${
                  role === r ? "border-accent bg-accent-soft" : "border-line-strong bg-surface hover:bg-canvas"
                }`}
              >
                {role === r && <span aria-hidden>✓ </span>}
                {ROLE_NAMES[r]}
              </button>
            ))}
          </div>
        </fieldset>
        {introError && (
          <p role="alert" className="mt-3 rounded-xl bg-attention-soft px-4 py-3 text-base text-attention">
            {introError}
          </p>
        )}
        <button
          type="button"
          disabled={!role || starting}
          onClick={start}
          className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-accent px-6 text-lg font-semibold text-white hover:bg-accent-strong disabled:opacity-40"
        >
          Začít
        </button>
      </div>
    );
  }

  if (phase.kind === "transition") {
    return (
      <p role="status" className="py-24 text-center text-xl text-ink-muted">
        Další úkol…
      </p>
    );
  }

  if (phase.kind === "onboarding") {
    return (
      <div className="mx-auto max-w-xl py-12 text-center">
        <h1 className="text-[2rem] leading-tight font-semibold">Děkujeme.</h1>
        <p className="mt-4 text-xl">Domluvíme vám krátké osobní seznámení s počítačem s kolegou.</p>
      </div>
    );
  }

  if (phase.kind === "results") {
    if (!showResults) {
      return (
        <p role="status" className="py-24 text-center text-xl text-ink-muted">
          Ukládám vaše odpovědi…
        </p>
      );
    }
    return <ResultsSummary summary={phase.summary} role={role ?? "administrative"} />;
  }

  if (phase.kind === "gate") {
    const def = findTest("L0-gate");
    return (
      <TestFrame
        key={phase.runId}
        definition={def}
        variant={phase.variant}
        role={role ?? "administrative"}
        onFinish={onGateFinish}
      />
    );
  }

  const def = findTest(phase.testId);
  return (
    <TestFrame
      key={phase.runId}
      definition={def}
      variant={phase.variant}
      role={role ?? "administrative"}
      onFinish={(r) => onTestFinish(r, phase.area, phase.level)}
      header={<RunnerHeader area={phase.area} />}
    />
  );
}

function RunnerHeader({ area }: { area: AreaId }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <p className="text-base font-medium text-ink-muted">
        Oblast {area} · {AREA_NAMES[area]}
      </p>
      <div role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={area} aria-label="Postup" className="flex gap-2">
        {AREAS.map((a) => (
          <span
            key={a}
            aria-hidden
            className={`size-3 rounded-full border-2 border-accent ${a < area ? "bg-accent" : a === area ? "bg-accent-soft ring-2 ring-accent ring-offset-2" : "bg-transparent"}`}
          />
        ))}
      </div>
    </div>
  );
}

> **Superseded (2026-11-28):** scoring, timing, help and flow are now defined in `plans/round-tests/`. The task specs below are still the source for scenario intent and DigComp mapping.

# Engine: types, config, scoring, staircase, estimate, variants

Everything here is plain TypeScript without React (except the `ComponentType` import in `types.ts`), so it is unit-testable with vitest. Implement it **first**. The code below is meant to be copied and adapted, not reinvented. Paths are relative to `web/src/assessment/`.

Setup: `npm i -D vitest`, add `"test": "vitest run"` to `web/package.json`. Vitest must resolve the `@/` alias: create `web/vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { include: ["src/**/*.test.ts"] },
});
```

## 1. `types.ts`

```ts
import type { ComponentType } from "react";

export type AreaId = 1 | 2 | 3 | 4 | 5;
export type Level = 1 | 2 | 3 | 4;              // DigComp Basic..Highly advanced
export type Role = "nurse" | "doctor" | "admin" | "other";
export type Outcome = "pass" | "ok" | "fail";
export type Ksa = "knowledge" | "skill" | "attitude";

export interface CompetenceRef {
  id: string;            // DigComp competence id, e.g. "4.2"; "0" for the Level 0 gate
  refs?: string[];       // e.g. ["CS4.2.14", "LO4.2.15"]
}

export interface TestComponentProps {
  variant: number;
  role: Role;
  report: (r: TestReport) => void;
  complete: () => void;
  disabled: boolean;
  helpActive: boolean;
}

export interface TestDefinition {
  id: string;
  area: AreaId | 0;
  level: Level | 0;
  competences: CompetenceRef[];
  ksa: Ksa[];
  aiLabel: "explicit" | "implicit" | "none";
  title: string;
  instruction: (variant: number, role: Role) => string;
  help: (variant: number, role: Role) => string;
  timeLimitMs: number;
  passTimeMs?: number;
  completion: "auto" | "button";
  variantCount: number;
  component: ComponentType<TestComponentProps>;
}

export interface TestReport {
  score: number;
  criticalError?: boolean;
  details: Record<string, unknown>;
}

export interface TestResult {
  testId: string;
  area: AreaId | 0;
  level: Level | 0;
  competences: CompetenceRef[];
  variant: number;
  role: Role;
  rawScore: number;        // what the test reported (clamped 0..1)
  score: number;           // effective score after the help penalty
  criticalError: boolean;
  outcome: Outcome;
  durationMs: number;
  timedOut: boolean;
  helpUsed: boolean;
  helpAtMs: number | null; // ms since test start when help was pressed
  interactionCount: number;
  startedAt: string;       // ISO
  details: Record<string, unknown>;
}

export interface AreaEstimate {
  area: AreaId;
  level: 0 | Level;
  scale8: number;                    // 0..8
  confidence: "normal" | "low";
  testsTaken: number;
}

export interface AssessmentSummary {
  areas: AreaEstimate[];
  basicDigitalSkills: boolean;       // every area level ≥ 1
  results: TestResult[];
  gate: { shown: boolean; passed: boolean | null; helpUsed: boolean; durationMs: number | null };
}
```

## 2. `config.ts`

```ts
export const TIME_LIMIT_MS = 30_000;
export const DEFAULT_PASS_TIME_MS = 20_000;
export const PASS_SCORE = 0.8;
export const OK_SCORE = 0.5;
export const HELP_SCORE_FACTOR = 0.6;
export const START_LEVEL = 2 as const;
export const SLOW_GATE_MS = 20_000;
export const MAX_TESTS_PER_AREA = 3;
export const SOFT_BUDGET_MS = 270_000;
export const TRANSITION_MS = 600;
export const FRAME_WIDTH = 960;
export const FRAME_HEIGHT = 600;
```

## 3. `engine/random.ts`

```ts
/** Deterministic PRNG. Same seed → same sequence. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string (FNV-1a). */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Fisher–Yates shuffle with a seed; returns a new array. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const rand = mulberry32(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
```

Tests (`random.test.ts`): same seed gives the same shuffle; different seeds give (usually) different order; shuffle keeps all elements; `hashString("a") !== hashString("b")`.

## 4. `engine/outcome.ts`

```ts
import { HELP_SCORE_FACTOR, OK_SCORE, PASS_SCORE } from "../config";
import { clamp01 } from "./random";
import type { Outcome } from "../types";

export function effectiveScore(raw: number, helpUsed: boolean): number {
  const s = clamp01(Number.isFinite(raw) ? raw : 0);
  return helpUsed ? s * HELP_SCORE_FACTOR : s;
}

export function classifyOutcome(i: {
  score: number;          // effective score
  criticalError: boolean;
  durationMs: number;
  timedOut: boolean;
  passTimeMs: number;
  helpUsed: boolean;
}): Outcome {
  if (i.criticalError) return "fail";
  if (i.score < OK_SCORE) return "fail";
  if (i.score >= PASS_SCORE && !i.timedOut && !i.helpUsed && i.durationMs <= i.passTimeMs) return "pass";
  return "ok";
}
```

Tests (`outcome.test.ts`), each a row:

| score | critical | duration | timedOut | passTime | help | expected |
|---|---|---|---|---|---|---|
| 1 | false | 10 000 | false | 20 000 | false | pass |
| 1 | false | 25 000 | false | 20 000 | false | ok |
| 1 | false | 30 000 | true | 20 000 | false | ok |
| 0.8 | false | 5 000 | false | 20 000 | false | pass |
| 0.79 | false | 5 000 | false | 20 000 | false | ok |
| 0.5 | false | 5 000 | false | 20 000 | false | ok |
| 0.49 | false | 5 000 | false | 20 000 | false | fail |
| 1 | true | 5 000 | false | 20 000 | false | fail |
| effectiveScore(1, true) = 0.6 | false | 5 000 | false | 20 000 | true | ok |
| effectiveScore(0.75, true) = 0.45 | false | 5 000 | false | 20 000 | true | fail |

Plus: `effectiveScore(1.4, false) === 1`, `effectiveScore(NaN, false) === 0`.

## 5. `engine/estimate.ts`

```ts
import type { AreaEstimate, AreaId, AssessmentSummary, Level, Outcome } from "../types";

export interface StepResult { level: Level; outcome: Outcome }

type LevelStatus = "pass" | "ok" | "fail";

/** Status per level: pass = only passes; ok = only ok, or a mix of solved and failed; fail = only fails. */
function statusByLevel(history: StepResult[]): Map<Level, { status: LevelStatus; mixed: boolean }> {
  const m = new Map<Level, { status: LevelStatus; mixed: boolean }>();
  for (const lvl of [1, 2, 3, 4] as Level[]) {
    const here = history.filter(h => h.level === lvl);
    if (here.length === 0) continue;
    const solved = here.filter(h => h.outcome !== "fail");
    const failed = here.some(h => h.outcome === "fail");
    if (solved.length === 0) m.set(lvl, { status: "fail", mixed: false });
    else if (failed) m.set(lvl, { status: "ok", mixed: true });
    else if (solved.some(h => h.outcome === "ok")) m.set(lvl, { status: "ok", mixed: false });
    else m.set(lvl, { status: "pass", mixed: false });
  }
  return m;
}

export function estimateArea(area: AreaId, history: StepResult[], budgetCut = false): AreaEstimate {
  const st = statusByLevel(history);
  const failedLevels = [...st].filter(([, s]) => s.status === "fail").map(([l]) => l);
  const lowestFail = failedLevels.length ? Math.min(...failedLevels) : Infinity;
  const solvedLevels = [...st].filter(([, s]) => s.status !== "fail").map(([l]) => l);
  const usable = solvedLevels.filter(l => l < lowestFail);
  const level = (usable.length ? Math.max(...usable) : 0) as 0 | Level;
  const scale8 = level === 0 ? 0 : st.get(level)!.status === "pass" ? 2 * level : 2 * level - 1;
  const contradictory = solvedLevels.some(l => l > lowestFail) || [...st.values()].some(s => s.mixed);
  const confidence = history.length <= 1 || contradictory || budgetCut ? "low" : "normal";
  return { area, level, scale8, confidence, testsTaken: history.length };
}

export function summarise(areas: AreaEstimate[], rest: Omit<AssessmentSummary, "areas" | "basicDigitalSkills">): AssessmentSummary {
  return { areas, basicDigitalSkills: areas.length === 5 && areas.every(a => a.level >= 1), ...rest };
}
```

Tests (`estimate.test.ts`), history as `level:outcome`:

| history | level | scale8 | confidence |
|---|---|---|---|
| 2:pass, 3:fail | 2 | 4 | normal |
| 2:fail, 1:pass | 1 | 2 | normal |
| 2:ok, 2:ok | 2 | 3 | normal |
| 2:pass, 3:pass, 4:pass | 4 | 8 | normal |
| 2:pass, 3:ok, 3:ok | 3 | 5 | normal |
| 2:fail, 1:fail | 0 | 0 | normal |
| 2:ok, 2:fail, 1:pass | 2 | 3 | low (mixed level 2) |
| 2:ok, 2:fail, 1:fail | 0 | 0 | low (solved 2 above failed 1) |
| 2:pass | 2 | 4 | low (one test) |
| (empty) | 0 | 0 | low |

## 6. `engine/staircase.ts`

```ts
import type { Level, Outcome } from "../types";
import type { StepResult } from "./estimate";

export function nextLevel(level: Level, outcome: Outcome): Level {
  if (outcome === "pass") return Math.min(level + 1, 4) as Level;
  if (outcome === "fail") return Math.max(level - 1, 1) as Level;
  return level;
}

export function shouldStopArea(history: StepResult[], maxTests: number): boolean {
  if (history.length >= maxTests) return true;
  const last = history[history.length - 1];
  if (!last) return false;
  // ceiling
  if (last.level === 4 && last.outcome === "pass") return true;
  // floor
  const failsAt1 = history.filter(h => h.level === 1 && h.outcome === "fail").length;
  if (failsAt1 >= 2) return true;
  const prev = history[history.length - 2];
  if (prev && prev.level === 2 && prev.outcome === "fail" && last.level === 1 && last.outcome === "fail") return true;
  // bracketed: solved at L and failed at L+1
  for (const a of history) {
    if (a.outcome === "fail") continue;
    if (history.some(b => b.outcome === "fail" && b.level === a.level + 1)) return true;
  }
  // stable: two ok at the same level
  for (const lvl of [1, 2, 3, 4]) {
    if (history.filter(h => h.level === lvl && h.outcome === "ok").length >= 2) return true;
  }
  return false;
}
```

Tests (`staircase.test.ts`):
- `nextLevel`: 2/pass→3, 4/pass→4, 2/ok→2, 2/fail→1, 1/fail→1.
- `shouldStopArea(h, 3)`:

| history | stop? | why |
|---|---|---|
| (empty) | no | |
| 2:pass | no | |
| 2:pass, 3:fail | yes | bracketed |
| 2:fail, 1:pass | yes | bracketed (1 solved, 2 failed) |
| 2:ok | no | |
| 2:ok, 2:ok | yes | stable |
| 2:pass, 3:pass, 4:pass | yes | max tests (also ceiling) |
| 3:pass, 4:pass | yes | ceiling |
| 2:fail, 1:fail | yes | floor |
| 1:fail, 1:fail | yes | floor (start level 1) |
| 1:fail | no | (start level 1, one more try) |
| 2:ok, 2:fail | no | |
| 2:ok, 2:fail, 1:pass | yes | max tests |

## 7. `engine/variants.ts`

```ts
import { hashString, mulberry32 } from "./random";

/** Pick a variant not yet used in this attempt. attemptSeed is random per attempt (runner). */
export function pickVariant(testId: string, variantCount: number, used: ReadonlySet<number>, attemptSeed: number): number {
  const all = Array.from({ length: variantCount }, (_, i) => i);
  const free = all.filter(i => !used.has(i));
  const pool = free.length ? free : all;
  const rand = mulberry32(attemptSeed ^ hashString(testId) ^ used.size);
  return pool[Math.floor(rand() * pool.length)];
}
```

Tests: never returns a used variant while free ones exist; returns something in range when all are used; same inputs → same output.

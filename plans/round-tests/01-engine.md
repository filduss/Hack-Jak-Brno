# Phase 1: engine (pure functions, no UI change)

> **Superseded in part 2026-11-28:** points, the time limit, help and retry are gone (one try, marked wrong buttons). See `docs/notes/2026-11-28-2124-honza-one-try-no-points.md`.

Goal: all rules of the new system as small pure modules with unit tests. After this phase nothing visible changes; the old code still compiles because nothing is removed yet.

Work in `web/src/assessment/`. Run `npx vitest run src/assessment/engine` often.

## 1.0 Branch

```bash
cd /home/honza/proj/hack/Hack-Jak-Brno   # repo root
git switch main && git pull
git switch -c feature/round-tests
```

## 1.1 `config.ts`: add constants (do not remove old ones yet)

Append to `web/src/assessment/config.ts`:

```ts
// ── Round-based test system (plans/round-tests/01-engine.md) ─────────────────────────────
// Hidden points per test. Tune after hand testing; nothing else may hard-code these numbers.
export const START_POINTS = 100;
/** No points are lost during the first GRACE_MS of a test. */
export const GRACE_MS = 5_000;
/** Points lost per full second after the grace period. */
export const POINTS_PER_SECOND = 3;
/** Points lost once when the person opens the help. Help never ends a test by itself. */
export const HELP_COST = 30;
/** A solved test with at least this many points is passed; anything else is failed. */
export const PASS_POINTS = 40;
/** A test counts as solved when its reported score reaches this (1 = fully correct). */
export const SOLVED_SCORE = 1;
/** Hard end of a test: the moment the time decay alone empties the points (39 s with the defaults). */
export const TIME_LIMIT_MS = GRACE_MS + Math.ceil(START_POINTS / POINTS_PER_SECOND) * 1000;
/** Most tests a run can have: 5 areas × 4 levels. */
export const MAX_TESTS = 20;
/** Reset-mode retry: how long the test stays locked after a wrong try before it starts over. */
export const RETRY_PAUSE_MS = 900;
/** Viewport at or below this width (or a landscape phone) gets the mobile layout. */
export const MOBILE_MAX_WIDTH_PX = 767;
```

## 1.2 `engine/points.ts` (new)

```ts
// Hidden points of one test (decision D4–D7 in plans/round-tests/README.md).
// points = START − POINTS_PER_SECOND·(full seconds after the grace period) − HELP_COST if help was opened,
// never below 0. The test ends at TIME_LIMIT_MS of active time; help never ends it.
import { GRACE_MS, HELP_COST, PASS_POINTS, POINTS_PER_SECOND, START_POINTS, TIME_LIMIT_MS } from "../config";

/** Points lost to time after `activeMs` of active time. */
export function timeDecay(activeMs: number): number {
  const over = Math.max(0, activeMs - GRACE_MS);
  return POINTS_PER_SECOND * Math.floor(over / 1000);
}

/** Points left after `activeMs`, with or without help. 0..START_POINTS. */
export function pointsAt(activeMs: number, helpUsed: boolean): number {
  return Math.max(0, START_POINTS - timeDecay(activeMs) - (helpUsed ? HELP_COST : 0));
}

export function isTimedOut(activeMs: number): boolean {
  return activeMs >= TIME_LIMIT_MS;
}

/** First active ms at which a solved test is no longer passed (exclusive deadline). Used for the
 *  plain-words rule on the results page ("do 26 s", "s nápovědou do 16 s"). */
export function passDeadlineMs(helpUsed: boolean): number {
  const budget = START_POINTS - PASS_POINTS - (helpUsed ? HELP_COST : 0); // points that may be lost to time
  if (budget < 0) return 0; // cannot pass at all
  return GRACE_MS + (Math.floor(budget / POINTS_PER_SECOND) + 1) * 1000;
}
```

`engine/points.test.ts`, cases (with the default config):

| call | expected |
|---|---|
| `pointsAt(0, false)` | 100 |
| `pointsAt(4_999, false)` | 100 |
| `pointsAt(5_999, false)` | 100 (first full second not yet over) |
| `pointsAt(6_000, false)` | 97 |
| `pointsAt(25_999, false)` | 40 |
| `pointsAt(26_000, false)` | 37 |
| `pointsAt(0, true)` | 70 |
| `pointsAt(15_999, true)` | 40 |
| `pointsAt(16_000, true)` | 37 |
| `pointsAt(38_999, false)` | 1 |
| `pointsAt(39_000, false)` | 0 |
| `pointsAt(120_000, true)` | 0 (never negative) |
| `isTimedOut(38_999)` / `isTimedOut(39_000)` | false / true |
| `passDeadlineMs(false)` / `passDeadlineMs(true)` | 26 000 / 16 000 |
| consistency | for every `ms` in 0..40 000 step 250 and both help values: `pointsAt(ms, h) >= PASS_POINTS` ⇔ `ms < passDeadlineMs(h)` |
| `TIME_LIMIT_MS` | 39 000 |

The consistency test is the important one: it guarantees that the words on the results page match the rule.

The numbers will be tuned after hand testing. Write the cases **in terms of the constants** where possible (e.g. `pointsAt(GRACE_MS + 1000, false) === START_POINTS - POINTS_PER_SECOND`, `isTimedOut(TIME_LIMIT_MS)`), and put the literal default values from the table into **one** `describe("default numbers")` block whose comment says "update when config.ts is tuned".

## 1.3 `engine/clock.ts` (new): pausable active time

Active time must not run while the browser tab is hidden or while the "turn your phone" overlay covers the test (fairness). Pure, immutable:

```ts
// Active time of one test: wall time minus pauses. Pure; pass `now` (performance.now()).
export interface Clock {
  startedAt: number;
  pausedAt: number | null; // set while paused
  pausedTotal: number; // ms spent paused before the current pause
}

export const startClock = (now: number): Clock => ({ startedAt: now, pausedAt: null, pausedTotal: 0 });

export function pauseClock(c: Clock, now: number): Clock {
  return c.pausedAt === null ? { ...c, pausedAt: now } : c;
}

export function resumeClock(c: Clock, now: number): Clock {
  return c.pausedAt === null ? c : { ...c, pausedAt: null, pausedTotal: c.pausedTotal + (now - c.pausedAt) };
}

export function activeMs(c: Clock, now: number): number {
  const end = c.pausedAt ?? now;
  return Math.max(0, Math.round(end - c.startedAt - c.pausedTotal));
}

export const isPaused = (c: Clock) => c.pausedAt !== null;
```

Tests: start at 1000, `activeMs(c, 4000)` = 3000; pause at 4000, `activeMs` at 9000 = 3000; resume at 9000, `activeMs` at 10 000 = 4000; double pause / double resume are no-ops; never negative.

## 1.4 `engine/outcome.ts` (rewrite)

The old `effectiveScore` / `classifyOutcome` (help ×0.6, pass/ok/fail) are replaced. Keep the file name so imports stay short, replace the content:

```ts
// One test's end: solved? → end reason → points → outcome (plans/round-tests/01-engine.md §1.4).
import { PASS_POINTS, SOLVED_SCORE } from "../config";
import { clamp01 } from "./random";
import { pointsAt } from "./points";
import type { Outcome, TestReport } from "../test-types";

export type EndReason = "solved" | "timeout" | "skipped" | "critical";

/** Fully correct and nothing irreversible went wrong. */
export function isSolved(r: TestReport): boolean {
  const s = clamp01(Number.isFinite(r.score) ? r.score : 0);
  return !r.criticalError && s >= SOLVED_SCORE - 1e-9;
}

/** What a try means: end the test (solved / critical) or let the person try again. */
export function judgeTry(r: TestReport): "solved" | "critical" | "retry" {
  if (r.criticalError) return "critical";
  return isSolved(r) ? "solved" : "retry";
}

/** Hidden points at the end. Only a solved test keeps points; every other end is 0. */
export function finalPoints(reason: EndReason, activeMs: number, helpUsed: boolean): number {
  return reason === "solved" ? pointsAt(activeMs, helpUsed) : 0;
}

export function outcomeOf(reason: EndReason, points: number): Outcome {
  return reason === "solved" && points >= PASS_POINTS ? "pass" : "fail";
}
```

Rewrite `engine/outcome.test.ts`:
- `judgeTry({score:1, details:{}})` → `"solved"`; `{score:0.99}` → `"retry"`; `{score:1, criticalError:true}` → `"critical"`; `{score:NaN}` → `"retry"`; `{score:1.5}` → `"solved"` (clamped).
- `finalPoints("solved", 10_000, false)` = 85; `finalPoints("timeout", 1_000, false)` = 0; `finalPoints("skipped", …)` = 0; `finalPoints("critical", …)` = 0.
- `outcomeOf("solved", 40)` = pass; `("solved", 39)` = fail; `("timeout", 100)` = fail.

`Outcome` in `test-types.ts` stays `"pass" | "ok" | "fail"` (old stored rows may contain `ok`; `estimate.ts` and `scoring.ts` read them). The new engine only produces `pass` and `fail`.

## 1.5 `engine/rounds.ts` (new): which test comes next

```ts
// Round scheduler (decision D2). Round r plays level r for every still-active area, in area order.
// An area stays active only while it passes; after level 4 it is done. Pure and immutable.
import type { AreaId, Level, Outcome } from "../test-types";

const ALL_AREAS: AreaId[] = [1, 2, 3, 4, 5];

export interface RoundsState {
  round: Level; // = the level played in this round
  pending: AreaId[]; // areas still to play in this round, in order
  passed: AreaId[]; // areas that passed in this round (go on to the next one)
  finished: boolean;
}

export const startRounds = (): RoundsState => ({ round: 1, pending: [...ALL_AREAS], passed: [], finished: false });

/** The next test to play, or null when the run is over. */
export function currentSlot(s: RoundsState): { area: AreaId; level: Level } | null {
  if (s.finished || s.pending.length === 0) return null;
  return { area: s.pending[0], level: s.round };
}

/** Record the outcome of the current slot and move on. */
export function recordOutcome(s: RoundsState, outcome: Outcome): RoundsState {
  if (s.finished || s.pending.length === 0) return s;
  const [area, ...rest] = s.pending;
  const passed = outcome === "pass" ? [...s.passed, area] : s.passed;
  if (rest.length > 0) return { ...s, pending: rest, passed };
  // round over
  if (passed.length === 0 || s.round === 4) return { round: s.round, pending: [], passed, finished: true };
  return { round: (s.round + 1) as Level, pending: [...passed].sort((a, b) => a - b), passed: [], finished: false };
}

/** True when `next` starts a new round compared with `prev` (show the round intro). */
export const startsNewRound = (prev: RoundsState, next: RoundsState) => !next.finished && next.round !== prev.round;

/** Highest level passed per area from an ordered list of (area, level, outcome). 0 = none. */
export function passedLevels(history: { area: AreaId; level: Level; outcome: Outcome }[]): Record<AreaId, 0 | Level> {
  const out: Record<AreaId, 0 | Level> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const h of history) if (h.outcome === "pass" && h.level > out[h.area]) out[h.area] = h.level;
  return out;
}
```

Note: only `pass` keeps an area going. `ok` never occurs in the new engine; if it did, it would count as not passed.

`engine/rounds.test.ts`, write a tiny helper `play(outcomes: (area, level) => Outcome)` that loops `currentSlot`/`recordOutcome` and returns the list of slots played. Cases:

1. **Everything passes** → 20 slots: `A1L1, A2L1, A3L1, A4L1, A5L1, A1L2, …, A5L4`, then `finished`.
2. **Everything fails** → 5 slots (level 1 of each area), finished.
3. **Mixed**: area 1 passes up to level 3, fails 4; area 2 fails 1; areas 3–5 pass 1, fail 2 →
   round 1: 1,2,3,4,5; round 2: 1,3,4,5; round 3: 1; round 4: 1 → 11 slots, finished.
4. Order inside a round is always ascending area id.
5. `startsNewRound` true exactly at the first slot of rounds 2, 3, 4.
6. `recordOutcome` on a finished state returns it unchanged.
7. `passedLevels` for case 3 = `{1: 3, 2: 0, 3: 1, 4: 1, 5: 1}`, and equals `estimateArea(area, steps).level` for each area (import from `./estimate`): this proves results and rounds agree.

## 1.6 Done when

- [ ] `npx vitest run src/assessment/engine` green (old `staircase.test.ts` and `estimate.test.ts` still pass; they are removed or kept in phase 3).
- [ ] `npx tsc --noEmit` green. **Expected break:** `shell/TestFrame.tsx` imports `effectiveScore` / `classifyOutcome`. To keep this phase green, do phase 1.4 **in the same commit as phase 2 step 2.3** or temporarily keep the two old functions at the bottom of `outcome.ts` marked `/** @deprecated removed in phase 2 */`. Prefer the second, simpler option.
- [ ] Commit: `engine: points, clock, rounds, new outcome rule`.

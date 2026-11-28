# Phase 3: round runner, real flow, server, seed, removal of the old runners

Goal: `/assessment` runs Stage 1 → rounds (desktop layout for now) → save → `/feedback` → `/results`. Stage 2 and the adaptive staircase are gone. The seed produces round-shaped demo data.

## 3.1 Registry helper

In `web/src/assessment/tests/registry.ts` add:

```ts
/** The one test of an area × level cell (D1). */
export function testFor(area: AreaId, level: Level): TestDefinition {
  const t = ALL_TESTS.find((x) => x.area === area && x.level === level);
  if (!t) throw new Error(`No test for area ${area} level ${level}`);
  return t;
}
```
(`catalogue.test.ts` already guarantees exactly one test per cell.)

## 3.2 `stages/rounds/RoundRunner.tsx` (new)

```tsx
"use client";
// The rounds (plans/round-tests/README.md D2): round 1 = level 1 of every area; each next round
// = next level, only in the areas passed in the round before. Before each round a short intro
// screen. Points stay hidden (TestFrame). Ends with onDone(all results in play order).
import { useState } from "react";
import { currentSlot, recordOutcome, startRounds, startsNewRound, type RoundsState } from "../../engine/rounds";
import { pickVariant } from "../../engine/variants";
import { TestFrame } from "../../shell/TestFrame";
import { testFor } from "../../tests/registry";
import type { Layout, Role, TestResult } from "../../test-types";
import { RoundIntro } from "./RoundIntro";

interface RoundRunnerProps {
  role: Role;
  seed: number; // random per attempt: picks each test's variant
  layout: Layout;
  onDone: (results: TestResult[]) => void;
  onDevTick?: Parameters<typeof TestFrame>[0]["onDevTick"]; // dev pages only
}

export function RoundRunner({ role, seed, layout, onDone, onDevTick }: RoundRunnerProps) {
  const [rounds, setRounds] = useState<RoundsState>(startRounds);
  const [results, setResults] = useState<TestResult[]>([]);
  const [intro, setIntro] = useState(true);
  const [task, setTask] = useState(1); // position inside the current round, from 1

  const slot = currentSlot(rounds);
  if (!slot) return null; // finished: onDone was already called

  if (intro) return <RoundIntro round={rounds.round} layout={layout} onContinue={() => setIntro(false)} />;

  const def = testFor(slot.area, slot.level);
  const variant = pickVariant(def.id, def.variantCount, new Set(), seed);

  const onFinish = (r: TestResult) => {
    const all = [...results, r];
    const next = recordOutcome(rounds, r.outcome);
    if (next.finished) return onDone(all);
    setResults(all);
    if (startsNewRound(rounds, next)) {
      setIntro(true);
      setTask(1);
    } else setTask((t) => t + 1);
    setRounds(next);
  };

  return (
    <TestFrame
      key={def.id} // each test runs at most once per run
      definition={def}
      variant={variant}
      role={role}
      layout={layout}
      onFinish={onFinish}
      progress={{ kind: "rounds", round: rounds.round, task }}
      onDevTick={onDevTick}
    />
  );
}
```

Write `stages/rounds/RoundRunner.test.ts` only for logic you extract; the scheduling itself is covered by `engine/rounds.test.ts`.

## 3.3 `stages/rounds/RoundIntro.tsx` (new)

One heading, one short line, one main button (CLAUDE.md UI rules). Use the existing parts: `TopBar` from `components/top-bar.tsx`, `Screen`, `Heading`, `Lead`, `Button` from `components/ui.tsx`. Same component on desktop and mobile (`Screen` is responsive; on mobile make the button full width: `className="w-full sm:w-auto"`).

| round | Heading | Lead | Button |
|---|---|---|---|
| 1 | Pět úkolů z běžného dne | Když se něco nepovede, zkuste to znovu. Nápověda je vždy po ruce. U každého úkolu se počítá i čas. | Začít |
| 2–4 | Kolo {round} | Teď přijdou o kousek těžší úkoly. | Pokračovat |

- Never say how many tasks rounds 2–4 have, and never say why an area is missing (that would reveal results).
- The sentence about time is deliberate (transparency: time decides pass/fail). Do not add "rychle" / "pospěšte si" or anything that creates pressure.
- Focus the heading on mount (`tabIndex={-1}` + `focus()`) so screen readers announce the new round.

## 3.4 `app/assessment/runner.tsx` (PlatformRunner)

1. Phases: `role` → `stage1` → `rounds` → `saving`. Replace `stage2` by `rounds`; render `<RoundRunner role seed layout onDone={save} />`.
2. Layout: `const layout = useRunLayout();` at the top of `PlatformRunner`. Until it is known (`null`), render nothing (it resolves on the first effect, before the person can click). Pass `layout` to `Stage1` (phase 5 uses it) and `RoundRunner`.
3. Height: on `layout === "mobile"` wrap Stage 1 and the rounds in `<div className="flex h-dvh flex-col">…</div>` (MobileStageLayout fills its parent, phase 5). Desktop stays as today.
4. `toDetailRecord`: drop `score` and `passTimeMs`; add `endReason`, `wrongAttempts`, `layout`. **Do not** put `points` into `DetailRecord` (D7: nothing on the results page may show points). Update the `DetailRecord` type in `result-detail.ts` accordingly (phase 4 rewrites the texts that used the old fields; for now make it compile).
5. Rewrite the header comment (Stage 2 → rounds, link to `plans/round-tests/`).

## 3.5 Server: `app/actions.ts` → `submitAssessment`

- `const OUTCOMES = ["pass", "fail"] as const;` (the new engine never sends `ok`).
- `const MAX_ANSWERS = MAX_TESTS;` (import `MAX_TESTS` from `@/assessment/config`). **Today it is 15 (`5 * MAX_TESTS_PER_AREA`), which would silently cut a 20-test run.**
- Everything else stays (catalogue lookup, duration clamp to 10 min, delete+create in a transaction).
- `scoring.ts` needs no change: `estimateArea` gives "highest level passed" for pass/fail histories. Add a case to `scoring.test.ts`: a round-shaped history (A1 pass L1, pass L2, fail L3; A2 fail L1) → area 1 `intermediate`, area 2 `below_basic`.

## 3.6 Seed and demo data (needed before the staircase can be deleted)

`web/src/lib/emram/demo-data.ts`, `answersForLevel` (currently walks the staircase): replace by the round shape: pass at levels 1..L, then fail at L+1 when L < 4.

```ts
/** Round-shaped answers for one area that score back to `level` (plans/round-tests D2/D3):
 *  passed at levels 1..L, then failed at L+1 (unless L is 4). below_basic = failed at level 1. */
export function answersForLevel(area: AreaId, level: AreaLevel): SeedAnswer[] {
  const target = LEVEL_NUMBER[level]; // 0 for below_basic … 4
  const answers: SeedAnswer[] = [];
  for (let l = 1; l <= Math.min(target + 1, 4); l++) {
    const test = CATALOGUE.find((t) => t.area === area && t.level === l)!;
    answers.push({ taskId: test.id, competence: test.competence, level: LEVEL_KEY[l as Level], outcome: l <= target ? "pass" : "fail" });
  }
  return answers;
}
```
Check that `LEVEL_NUMBER.below_basic` is 0 in that file (it must be for the old code too); remove the imports of `nextLevel`, `shouldStopArea`, `START_LEVEL`, `MAX_TESTS_PER_AREA`.

`demo-data.test.ts` → `answersForLevel` test: `toBeLessThanOrEqual(4)` instead of 3; add: levels are consecutive from 1, every answer but the last is `pass`, the last is `fail` unless the level is `highly_advanced`.

`prisma/seed.ts`: store answers in **round order** (all level-1 answers by area, then level 2, …), as a real run would:

```ts
const perArea = AREAS.map(({ id }) => answersForLevel(id, levels[id][k]).map((a) => ({ ...a, area: id })));
const answers = (["basic", "intermediate", "advanced", "highly_advanced"] as const)
  .flatMap((lvl) => perArea.flatMap((list) => list.filter((a) => a.level === lvl)))
  .map((a, seq) => ({
    ...a,
    seq,
    durationMs: Math.round(a.outcome === "pass" ? 6_000 + durationRandom() * 19_000 : 15_000 + durationRandom() * 24_000),
  }));
```
Create `const durationRandom = rng(99);` next to `followupRandom`: a **separate** random stream, so the demo levels per workplace (drawn from `random`) stay exactly as today and the admin demo picture does not change. Update the comment "One adaptive run per person…" → "One round-based run per person…".

Run `npm run db:seed` locally (SQLite) and open `/admin` (password in `docs/challenge.md`): the round pages, stages and focus pages must render. **Never run `npm run db:seed:prod`.**

## 3.7 Delete the old runners

After 3.1–3.6 are green, delete (check each with `grep -rn` first; nothing else may import them):

- `web/src/assessment/stages/stage2/` (`Stage2.tsx`, `list.ts`, `list.test.ts`)
- `web/src/assessment/shell/AssessmentRunner.tsx`, `shell/ResultsSummary.tsx`
- `web/src/assessment/engine/staircase.ts`, `staircase.test.ts`
- from `config.ts`: `DEFAULT_PASS_TIME_MS`, `PASS_SCORE`, `OK_SCORE`, `HELP_SCORE_FACTOR`, `START_LEVEL`, `SLOW_GATE_MS`, `MAX_TESTS_PER_AREA`, `SOFT_BUDGET_MS`, `TRANSITION_MS` (and the deprecated helpers you may have kept in `outcome.ts`). `result-detail.ts` still imports three of them until phase 4: do phase 4 §4.1 first or keep those three until then. Never leave a broken build.
- `engine/estimate.ts` → `summarise` and `AssessmentSummary` (`test-types.ts`) are only used by the deleted runner: delete them and their test cases.

## 3.8 Dev pages

- `/assessment/dev/run` (`app/assessment/dev/run/run-dev.tsx`): replace `AssessmentRunner` by a small dev harness: selects for role and layout (`Počítač` / `Mobil 390×844`), a "Spustit" button, then `RoundRunner` (mobile inside a phone-sized box as in the sandbox) with a live points panel (`onDevTick`), and at the end a table: test id, end reason, points, outcome, active time, help, wrong tries; below it the area levels from `estimateArea`. Not available in production (keep the existing guard).
- `DevSandbox` header comment: "Reference for all 21 tests; the real flow runs only the 10 of …stage2…" → "All tests; the real flow plays them in rounds (stages/rounds)".

## 3.9 Done when

- [ ] Desktop: `/assessment` (code `DEMO`, `npm run db:seed` first) → workplace → position → Stage 1 → "Pět úkolů z běžného dne" → 5 tests → "Kolo 2" (if any passed) → … → saving → `/feedback` → `/results` shows levels matching what you did.
- [ ] Pass everything: 20 tests are saved (check `Answer` rows in `npm run db:studio`: 20 rows, `seq` 0..19, outcomes pass).
- [ ] Fail everything: 5 tests, all areas "Začínáte".
- [ ] `grep -rn "stage2\|AssessmentRunner\|staircase\|MAX_TESTS_PER_AREA\|HELP_SCORE_FACTOR\|DEFAULT_PASS_TIME_MS" web/src web/prisma` → no hits (except docs/notes).
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build` green. Admin pages render with the new seed.
- [ ] Commits: `assessment: round runner in the real flow`, `api: accept 20 answers, pass/fail only`, `seed: round-shaped demo runs`, `assessment: remove Stage 2 and the adaptive runner`.

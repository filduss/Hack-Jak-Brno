// Synthetic respondent profiles for the seed (pure, so a test can prove what the demo shows).
// Why not random answers: random draws cannot guarantee a spread of stages.
// Only type imports from "@/…" (values via relative paths): the seed runs this file outside Next.
import type { AreaId, AreaLevel } from "@/assessment/types";
import type { Level, Outcome } from "@/assessment/test-types";
import { MAX_TESTS_PER_AREA, START_LEVEL } from "../../assessment/config";
import type { StepResult } from "../../assessment/engine/estimate";
import { nextLevel, shouldStopArea } from "../../assessment/engine/staircase";
import { CATALOGUE, LEVEL_KEY } from "../../assessment/tests/catalogue";
import type { StageId } from "./stages";

export type LevelShares = Record<AreaLevel, number>; // percentages, must sum to 100

/** Shares below_basic, basic, intermediate, advanced, highly_advanced (default 0). */
function sh(belowBasic: number, basic: number, intermediate: number, advanced: number, highlyAdvanced = 0): LevelShares {
  return { below_basic: belowBasic, basic, intermediate, advanced, highly_advanced: highlyAdvanced };
}

export type DemoProfile = {
  workplace: string; // Workplace.code from seed.ts
  people: number; // size of the newest ended round's group
  shares: LevelShares; // the weakest area (Bezpečnost), which sets the stage; other areas are lifted by AREA_LIFT ...
  overrides?: Partial<Record<AreaId, LevelShares>>; // ... except these, used as given
  expectedStage: StageId | null; // null = hidden (< MIN_GROUP_SIZE)
};

// One workplace per stage 0–6, one hidden, and one clear weak area (LUZ: Bezpečnost).
export const DEMO_PROFILES: DemoProfile[] = [
  { workplace: "URG", people: 6, shares: sh(66, 17, 17, 0), expectedStage: 0 },
  { workplace: "LUZ", people: 12, shares: sh(30, 40, 25, 5), overrides: { 4: sh(45, 35, 15, 5) }, expectedStage: 1 },
  { workplace: "AMB", people: 9, shares: sh(22, 45, 33, 0), expectedStage: 2 },
  { workplace: "SAL", people: 8, shares: sh(0, 85, 15, 0), expectedStage: 3 },
  { workplace: "BO", people: 6, shares: sh(0, 67, 33, 0), expectedStage: 4 },
  { workplace: "LAB", people: 7, shares: sh(0, 43, 57, 0), expectedStage: 5 },
  { workplace: "POJ", people: 10, shares: sh(0, 20, 60, 20), expectedStage: 6 },
  { workplace: "RAD", people: 3, shares: sh(34, 33, 33, 0), expectedStage: null },
];

const ORDER: AreaLevel[] = ["below_basic", "basic", "intermediate", "advanced", "highly_advanced"];
const AREA_IDS: AreaId[] = [1, 2, 3, 4, 5];

/**
 * Percentage points each area sits above a workplace's base shares, so the areas differ in the demo
 * (management's "Na co se zaměřit" needs a ranking): Bezpečnost weakest (typical in hospitals),
 * then Řešení problémů, Práce s informacemi, Tvorba dokumentů, Komunikace strongest.
 * Lifting only moves people up, so every area is at least as strong as Bezpečnost and the stage,
 * set by the weakest area, stays exactly `expectedStage` (demo-data.test.ts proves it).
 */
export const AREA_LIFT: Record<AreaId, number> = { 1: 20, 2: 80, 3: 30, 4: 0, 5: 8 };

/** Largest-remainder quotas, then a seeded shuffle. Deterministic for a given `random`. */
export function assignLevels(n: number, shares: LevelShares, random: () => number): AreaLevel[] {
  const exact = ORDER.map((l) => (shares[l] * n) / 100); // multiply first, then divide: no float noise
  const counts = exact.map(Math.floor);
  const left = n - counts.reduce((a, b) => a + b, 0);
  const byRemainder = exact
    .map((e, i) => ({ i, rem: e - Math.floor(e) }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i); // ties go to the lower level
  for (let k = 0; k < left; k++) counts[byRemainder[k].i]++;

  const levels = ORDER.flatMap((l, i) => Array<AreaLevel>(counts[i]).fill(l));
  for (let i = levels.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [levels[i], levels[j]] = [levels[j], levels[i]];
  }
  return levels;
}

/** Earlier rounds: move up to `points` percentage points from every level to the one below. */
export function shiftDown(shares: LevelShares, points: number): LevelShares {
  const moved = ORDER.map((l, i) => (i === 0 ? 0 : Math.min(points, shares[l])));
  const out = {} as LevelShares;
  ORDER.forEach((l, i) => {
    out[l] = shares[l] - moved[i] + (moved[i + 1] ?? 0);
  });
  return out;
}

/** Move up to `points` percentage points from every level to the one above (mirror of shiftDown). */
export function shiftUp(shares: LevelShares, points: number): LevelShares {
  const last = ORDER.length - 1;
  const moved = ORDER.map((l, i) => (i === last ? 0 : Math.min(points, shares[l])));
  const out = {} as LevelShares;
  ORDER.forEach((l, i) => {
    out[l] = shares[l] - moved[i] + (i > 0 ? moved[i - 1] : 0);
  });
  return out;
}

/** One level per person and area for a group of `people`. Person i takes `[area][i]`. */
export function levelsForGroup(
  profile: DemoProfile,
  people: number,
  behindPoints: number,
  random: () => number,
): Record<AreaId, AreaLevel[]> {
  const out = {} as Record<AreaId, AreaLevel[]>;
  for (const area of AREA_IDS) {
    const base = profile.overrides?.[area] ?? shiftUp(profile.shares, AREA_LIFT[area]);
    out[area] = assignLevels(people, shiftDown(base, behindPoints), random);
  }
  return out;
}

const LEVEL_NUMBER: Record<AreaLevel, 0 | Level> = {
  below_basic: 0,
  basic: 1,
  intermediate: 2,
  advanced: 3,
  highly_advanced: 4,
};

export type SeedAnswer = { taskId: string; competence: string; level: string; outcome: Outcome };

/**
 * One area of a real adaptive run that ends on exactly `level`: walked through the engine's own
 * staircase (start at START_LEVEL, its stop rules), passing every test up to `level` and failing above.
 * `scoreAreas` then returns `level` (demo-data.test.ts proves it).
 */
export function answersForLevel(area: AreaId, level: AreaLevel): SeedAnswer[] {
  const target = LEVEL_NUMBER[level];
  const history: StepResult[] = [];
  const answers: SeedAnswer[] = [];
  let current: Level = START_LEVEL;
  while (!shouldStopArea(history, MAX_TESTS_PER_AREA)) {
    const test = CATALOGUE.find((t) => t.area === area && t.level === current)!;
    const outcome: Outcome = current <= target ? "pass" : "fail";
    history.push({ level: current, outcome });
    answers.push({ taskId: test.id, competence: test.competence, level: LEVEL_KEY[current], outcome });
    current = nextLevel(current, outcome);
  }
  return answers;
}

// Synthetic respondent profiles for the seed (pure, so a test can prove what the demo shows).
// Why not random answers: random draws cannot guarantee a spread of stages, and the placeholder
// tasks are all Intermediate, so "Základní" and "Pokročilá" would never appear.
// Only type imports from "@/…": the seed runs this file outside Next.
import type { AreaId, AreaLevel } from "@/assessment/types";
import type { StageId } from "./stages";

export type LevelShares = Record<AreaLevel, number>; // percentages, must sum to 100

export type DemoProfile = {
  workplace: string; // Workplace.code from seed.ts
  people: number; // size of the newest ended round's group
  shares: LevelShares; // same for all areas ...
  overrides?: Partial<Record<AreaId, LevelShares>>; // ... except these
  expectedStage: StageId | null; // null = hidden (< MIN_GROUP_SIZE)
};

// One workplace per stage 0–6, one hidden, and one clear weak area (INT: Bezpečnost).
export const DEMO_PROFILES: DemoProfile[] = [
  { workplace: "URG", people: 6, shares: { below_basic: 66, basic: 17, intermediate: 17, advanced: 0 }, expectedStage: 0 },
  {
    workplace: "INT",
    people: 12,
    shares: { below_basic: 30, basic: 40, intermediate: 25, advanced: 5 },
    overrides: { 4: { below_basic: 45, basic: 35, intermediate: 15, advanced: 5 } },
    expectedStage: 1,
  },
  { workplace: "GPK", people: 9, shares: { below_basic: 22, basic: 45, intermediate: 33, advanced: 0 }, expectedStage: 2 },
  { workplace: "CHIR", people: 8, shares: { below_basic: 0, basic: 85, intermediate: 15, advanced: 0 }, expectedStage: 3 },
  { workplace: "EKO", people: 6, shares: { below_basic: 0, basic: 67, intermediate: 33, advanced: 0 }, expectedStage: 4 },
  { workplace: "LAB", people: 7, shares: { below_basic: 0, basic: 43, intermediate: 57, advanced: 0 }, expectedStage: 5 },
  { workplace: "IT", people: 10, shares: { below_basic: 0, basic: 20, intermediate: 60, advanced: 20 }, expectedStage: 6 },
  { workplace: "RAD", people: 3, shares: { below_basic: 34, basic: 33, intermediate: 33, advanced: 0 }, expectedStage: null },
];

const ORDER: AreaLevel[] = ["below_basic", "basic", "intermediate", "advanced"];
const AREA_IDS: AreaId[] = [1, 2, 3, 4, 5];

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

/** One level per person and area for a group of `people`. Person i takes `[area][i]`. */
export function levelsForGroup(
  profile: DemoProfile,
  people: number,
  behindPoints: number,
  random: () => number,
): Record<AreaId, AreaLevel[]> {
  const out = {} as Record<AreaId, AreaLevel[]>;
  for (const area of AREA_IDS) {
    out[area] = assignLevels(people, shiftDown(profile.overrides?.[area] ?? profile.shares, behindPoints), random);
  }
  return out;
}

type SeedAnswer = { taskId: string; level: "basic" | "intermediate" | "advanced"; outcome: "correct" | "wrong" };

/** Answer rows that make `scoreAreas` return exactly `level` for one area, mimicking the adaptive staircase. */
export function answersForLevel(area: AreaId, level: AreaLevel): SeedAnswer[] {
  const a = (l: SeedAnswer["level"], outcome: SeedAnswer["outcome"]): SeedAnswer => ({
    taskId: `seed-a${area}-${l}`,
    level: l,
    outcome,
  });
  switch (level) {
    case "below_basic":
      return [a("basic", "wrong")];
    case "basic":
      return [a("intermediate", "wrong"), a("basic", "correct")];
    case "intermediate":
      return [a("intermediate", "correct"), a("advanced", "wrong")];
    case "advanced":
      return [a("intermediate", "correct"), a("advanced", "correct")];
  }
}

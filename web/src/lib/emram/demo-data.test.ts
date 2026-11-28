import { describe, expect, it } from "vitest";
import { AREAS } from "@/assessment/areas";
import { scoreAreas, type AreaScores } from "@/assessment/scoring";
import type { AreaLevel } from "@/assessment/types";
import type { LatestResult } from "../aggregate";
import { answersForLevel, assignLevels, DEMO_PROFILES, levelsForGroup, shiftDown } from "./demo-data";
import { summarizeReadiness } from "./evaluate";

// Same generator as prisma/seed.ts.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const count = (levels: AreaLevel[]) =>
  (["below_basic", "basic", "intermediate", "advanced"] as const).map((l) => levels.filter((x) => x === l).length);

const INT = DEMO_PROFILES.find((p) => p.workplace === "INT")!;

describe("assignLevels", () => {
  it("fills quotas by largest remainder and is deterministic", () => {
    const a = assignLevels(12, INT.shares, rng(42));
    expect(a).toHaveLength(12);
    expect(count(a)).toEqual([4, 5, 3, 0]);
    expect(assignLevels(12, INT.shares, rng(42))).toEqual(a);
  });
  it("uses the override for its area", () => {
    expect(count(assignLevels(12, INT.overrides![4]!, rng(1)))).toEqual([5, 4, 2, 1]);
  });
});

describe("shiftDown", () => {
  it("keeps 100 % and moves people one level down", () => {
    const s = shiftDown({ below_basic: 0, basic: 20, intermediate: 60, advanced: 20 }, 10);
    expect(s).toEqual({ below_basic: 10, basic: 20, intermediate: 60, advanced: 10 });
    expect(Object.values(s).reduce((a, b) => a + b, 0)).toBe(100);
  });
});

describe("demo profiles", () => {
  const random = rng(42);
  const results: LatestResult[] = [];
  const workplaces = DEMO_PROFILES.map((p) => ({ id: p.workplace, name: p.workplace }));
  for (const p of DEMO_PROFILES) {
    const levels = levelsForGroup(p, p.people, 0, random);
    for (let i = 0; i < p.people; i++) {
      const scores: AreaScores = {};
      for (const { id } of AREAS) scores[id] = levels[id][i];
      results.push({ workplaceId: p.workplace, scores });
    }
  }
  const r = summarizeReadiness(workplaces, results);

  it("shows the intended stage per workplace", () => {
    for (const p of DEMO_PROFILES) {
      const row = r.workplaces.find((w) => w.id === p.workplace)!;
      if (p.expectedStage === null) expect(row.status).toBe("suppressed");
      else expect(row.status === "ok" && row.stage).toBe(p.expectedStage);
    }
  });
  it("gives the hospital stage 2 and one workplace on each of stages 0–6", () => {
    expect(r.hospital.evaluation?.stage).toBe(2);
    expect(r.hospital.distribution).toEqual([1, 1, 1, 1, 1, 1, 1, 0]);
  });
  it("makes Bezpečnost the biggest gap of INT", () => {
    const int = r.workplaces.find((w) => w.id === "INT");
    expect(int?.status === "ok" && int.gaps[0].area).toBe(4);
  });
});

describe("answersForLevel", () => {
  it("scores back to exactly the requested level", () => {
    for (const level of ["below_basic", "basic", "intermediate", "advanced"] as const) {
      const answers = answersForLevel(3, level).map((a) => ({ ...a, area: 3 }));
      expect(scoreAreas(answers)[3]).toBe(level);
    }
  });
});

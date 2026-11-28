import { describe, expect, it } from "vitest";
import { AREAS } from "@/assessment/areas";
import { scoreAreas, type AreaScores } from "@/assessment/scoring";
import type { AreaLevel } from "@/assessment/types";
import type { LatestResult } from "../aggregate";
import { AREA_LIFT, answersForLevel, assignLevels, DEMO_PROFILES, levelsForGroup, shiftDown, shiftUp } from "./demo-data";
import { summarizeRound } from "../aggregate";
import { summarizeReadiness } from "./evaluate";

// Same generator as prisma/seed.ts.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const count = (levels: AreaLevel[]) =>
  (["below_basic", "basic", "intermediate", "advanced", "highly_advanced"] as const).map((l) => levels.filter((x) => x === l).length);

const LUZ = DEMO_PROFILES.find((p) => p.workplace === "LUZ")!;

describe("assignLevels", () => {
  it("fills quotas by largest remainder and is deterministic", () => {
    const a = assignLevels(12, LUZ.shares, rng(42));
    expect(a).toHaveLength(12);
    expect(count(a)).toEqual([4, 5, 3, 0, 0]);
    expect(assignLevels(12, LUZ.shares, rng(42))).toEqual(a);
  });
  it("uses the override for its area", () => {
    expect(count(assignLevels(12, LUZ.overrides![4]!, rng(1)))).toEqual([5, 4, 2, 1, 0]);
  });
});

describe("shiftDown", () => {
  it("keeps 100 % and moves people one level down", () => {
    const s = shiftDown({ below_basic: 0, basic: 20, intermediate: 60, advanced: 20, highly_advanced: 0 }, 10);
    expect(s).toEqual({ below_basic: 10, basic: 20, intermediate: 60, advanced: 10, highly_advanced: 0 });
    expect(Object.values(s).reduce((a, b) => a + b, 0)).toBe(100);
  });
});

describe("shiftUp", () => {
  it("keeps 100 % and moves people one level up", () => {
    const s = shiftUp({ below_basic: 30, basic: 40, intermediate: 25, advanced: 5, highly_advanced: 0 }, 10);
    expect(s).toEqual({ below_basic: 20, basic: 40, intermediate: 25, advanced: 10, highly_advanced: 5 });
    expect(Object.values(s).reduce((a, b) => a + b, 0)).toBe(100);
  });
  it("leaves Bezpečnost on the base shares", () => {
    expect(AREA_LIFT[4]).toBe(0);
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
      results.push({ workplaceIds: [p.workplace], scores });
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
  it("makes Bezpečnost the biggest gap of LUZ", () => {
    const luz = r.workplaces.find((w) => w.id === "LUZ");
    expect(luz?.status === "ok" && luz.gaps[0].area).toBe(4);
  });

  it("ranks the areas for management: Bezpečnost needs the most support, Komunikace the least", () => {
    const pct = summarizeRound(results).needSupportPct;
    const order = AREAS.map((a) => a.id).sort((a, b) => (pct[b] ?? 0) - (pct[a] ?? 0));
    expect(order[0]).toBe(4);
    expect(order[4]).toBe(2);
    expect(new Set(Object.values(pct)).size).toBe(5); // all five differ
  });
});

describe("answersForLevel", () => {
  it("scores back to exactly the requested level in round shape", () => {
    for (const level of ["below_basic", "basic", "intermediate", "advanced", "highly_advanced"] as const) {
      for (const area of [1, 2, 3, 4, 5] as const) {
        const answers = answersForLevel(area, level).map((a, seq) => ({ ...a, seq, area }));
        expect(scoreAreas(answers)[area]).toBe(level);
        expect(answers.length).toBeLessThanOrEqual(4);
        for (const a of answers) expect(a.taskId).toMatch(new RegExp(`^A${area}-`));
        answers.forEach((a, idx) => {
          expect(a.taskId).toContain(`-L${idx + 1}-`);
          const isLast = idx === answers.length - 1;
          expect(a.outcome).toBe(isLast && level !== "highly_advanced" ? "fail" : "pass");
        });
      }
    }
  });
});

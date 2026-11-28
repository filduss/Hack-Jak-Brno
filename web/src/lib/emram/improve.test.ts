import { describe, expect, it } from "vitest";
import { AREAS } from "@/assessment/areas";
import { COURSES } from "@/assessment/courses";
import { plansByArea, SKILLS, STEPS } from "./improve";

describe("improve", () => {
  it("has DigComp skills for every area and level, with a CS id of that area", () => {
    for (const { id } of AREAS) {
      for (const level of ["basic", "intermediate", "advanced"] as const) {
        expect(SKILLS[id][level].length).toBeGreaterThan(0);
        for (const s of SKILLS[id][level]) expect(s.cs).toMatch(new RegExp(`^CS${id}\\.\\d\\.\\d{2}$`));
      }
      expect(COURSES.some((c) => c.area === id)).toBe(true);
    }
    expect(STEPS.basic.length).toBeGreaterThan(0);
  });
  it("groups gaps by area, keeps the gap order and picks the lowest level", () => {
    const plans = plansByArea([
      { area: 4, minLevel: "intermediate", currentPct: 40, targetPct: 90 },
      { area: 2, minLevel: "basic", currentPct: 70, targetPct: 90 },
      { area: 4, minLevel: "advanced", currentPct: 5, targetPct: 20 },
    ]);
    expect(plans.map((p) => p.area)).toEqual([4, 2]);
    expect(plans[0]).toMatchObject({ level: "intermediate" });
    expect(plans[0].gaps).toHaveLength(2);
  });
});

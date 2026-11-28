import { describe, expect, it } from "vitest";
import { AREAS } from "@/assessment/areas";
import type { AreaScores } from "@/assessment/scoring";
import type { AreaLevel } from "@/assessment/types";
import type { LatestResult } from "../aggregate";
import { evaluateStage, reachedPct, summarizeReadiness, weakestPct } from "./evaluate";
import type { Stage } from "./stages";

const allAreas = (level: AreaLevel): AreaScores => Object.fromEntries(AREAS.map((a) => [a.id, level]));
const person = (workplaceId: string, scores: AreaScores): LatestResult => ({ workplaceIds: [workplaceId], scores });
/** group("w", [["basic", 5], ["below_basic", 5]]): many people, every area at the same level. */
const group = (workplaceId: string, spec: [AreaLevel, number][]): LatestResult[] =>
  spec.flatMap(([level, n]) => Array.from({ length: n }, () => person(workplaceId, allAreas(level))));

describe("reachedPct", () => {
  it("is the share at each level or higher", () => {
    const people = [
      ...Array(4).fill("below_basic"),
      ...Array(3).fill("basic"),
      ...Array(3).fill("intermediate"),
    ].map((l: AreaLevel) => person("w", { 1: l }));
    expect(reachedPct(people)[1]).toEqual({ basic: 60, intermediate: 30, advanced: 0 });
  });
  it("rounds to a whole percent", () => {
    const people = group("w", [["intermediate", 1], ["basic", 7]]);
    expect(reachedPct(people)[1]?.intermediate).toBe(13); // 12.5
  });
  it("leaves out an area measured for fewer than 5 people", () => {
    const people = group("w", [["basic", 10]]).map((p, i) => (i < 4 ? p : person("w", { 1: "basic", 2: "basic", 4: "basic", 5: "basic" })));
    const r = reachedPct(people);
    expect(r[3]).toBeUndefined();
    expect(r[1]).toBeDefined();
  });
});

describe("evaluateStage", () => {
  it("puts a group with nobody at Basic on stage 0 and lists every area as a gap", () => {
    const e = evaluateStage(reachedPct(group("w", [["below_basic", 5]])));
    expect(e.stage).toBe(0);
    expect(e.nextStage).toBe(1);
    expect(e.gaps).toHaveLength(5);
    for (const g of e.gaps) expect(g).toMatchObject({ minLevel: "basic", currentPct: 0, targetPct: 50 });
  });
  it("uses >= at the boundary", () => {
    const at = (basic: number) => evaluateStage(reachedPct(group("w", [["basic", basic], ["below_basic", 100 - basic]]))).stage;
    expect(at(50)).toBe(1);
    expect(at(49)).toBe(0);
  });
  it("never grants a higher stage past an unmet lower one", () => {
    const stages: Stage[] = [
      { id: 0, nameCs: "a", criteria: [] },
      { id: 1, nameCs: "b", criteria: [{ minLevel: "basic", minSharePct: 50 }] },
      { id: 2, nameCs: "c", criteria: [{ minLevel: "advanced", minSharePct: 100 }] },
      { id: 3, nameCs: "d", criteria: [{ minLevel: "basic", minSharePct: 50 }] },
    ];
    const e = evaluateStage(reachedPct(group("w", [["basic", 6]])), stages);
    expect(e.stage).toBe(1);
    expect(e.nextStage).toBe(2);
  });
  it("blocks progress on an area nobody was measured in", () => {
    const people = Array.from({ length: 8 }, () => person("w", { 1: "advanced", 2: "advanced", 3: "advanced", 4: "advanced" }));
    const e = evaluateStage(reachedPct(people));
    expect(e.stage).toBe(0);
    expect(e.gaps).toContainEqual({ area: 5, minLevel: "basic", currentPct: null, targetPct: 50 });
  });
  it("sorts gaps by shortfall, then area; the top stage has none", () => {
    const people = Array.from({ length: 10 }, (_, i) =>
      person("w", { 1: "basic", 2: "basic", 3: i < 4 ? "basic" : "below_basic", 4: "basic", 5: i < 2 ? "basic" : "below_basic" }),
    );
    const gaps = evaluateStage(reachedPct(people)).gaps;
    expect(gaps.map((g) => g.area)).toEqual([5, 3]); // area 5 is 30 points short, area 3 only 10
    const top = evaluateStage(reachedPct(group("w", [["advanced", 10]])));
    expect(top).toEqual({ stage: 7, nextStage: null, gaps: [] });
  });
});

describe("weakestPct", () => {
  it("is the minimum across areas, null when one is unmeasured", () => {
    const people = Array.from({ length: 10 }, (_, i) => person("w", { ...allAreas("basic"), 4: i < 3 ? "basic" : "below_basic" }));
    expect(weakestPct(reachedPct(people))).toEqual({ basic: 30, intermediate: 0 });
    expect(weakestPct({})).toEqual({ basic: null, intermediate: null });
  });
});

const WPS = ["A", "B", "C"].map((id) => ({ id, name: id }));

describe("summarizeReadiness", () => {
  it("tells no data, hidden and visible workplaces apart", () => {
    const r = summarizeReadiness(WPS, [...group("B", [["basic", 4]]), ...group("C", [["basic", 5]])]);
    expect(r.workplaces.map((w) => w.status)).toEqual(["no_data", "suppressed", "ok"]);
  });
  it("pools the hospital from visible workplaces only", () => {
    const results = [...group("A", [["advanced", 10]]), ...group("B", [["below_basic", 4]])];
    const r = summarizeReadiness(WPS, results);
    const a = r.workplaces[0];
    expect(a.status === "ok" && r.hospital.evaluation?.stage === a.stage).toBe(true);
    expect(r.hospital.hiddenWorkplaces).toBe(1);
  });
  it("has no evaluation when nothing is visible", () => {
    expect(summarizeReadiness(WPS, group("A", [["basic", 4]])).hospital.evaluation).toBeNull();
  });
  it("exposes no head count or person data", () => {
    const r = summarizeReadiness(WPS, [...group("A", [["basic", 6]]), ...group("B", [["basic", 2]])]);
    const json = JSON.stringify(r);
    for (const key of ["respondents", "participantId", "count"]) expect(json).not.toContain(`"${key}"`);
    const ok = r.workplaces.find((w) => w.status === "ok")!;
    expect(Object.keys(ok).sort()).toEqual(["gaps", "id", "name", "nextStage", "stage", "status", "weakest"]);
  });
  it("counts every visible workplace once in the distribution", () => {
    const r = summarizeReadiness(WPS, [...group("A", [["advanced", 6]]), ...group("C", [["basic", 5]])]);
    expect(r.hospital.distribution).toHaveLength(8);
    expect(r.hospital.distribution.reduce((a, b) => a + b, 0)).toBe(2);
  });
  it("exposes pooled area percentages from visible workplaces only when available", () => {
    expect(summarizeReadiness(WPS, group("A", [["basic", 4]])).hospital.reached).toBeUndefined();
    const r = summarizeReadiness(WPS, [...group("A", [["intermediate", 6]]), ...group("B", [["below_basic", 4]])]);
    expect(r.hospital.reached?.[1]).toEqual({ basic: 100, intermediate: 100, advanced: 0 });
    expect(JSON.stringify(r.hospital.reached)).not.toContain("count");
  });
});

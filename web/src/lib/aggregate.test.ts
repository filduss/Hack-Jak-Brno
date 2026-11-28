import { describe, expect, it } from "vitest";
import {
  latestPerParticipant,
  readyFromNeedSupport,
  summarizeAreaLevels,
  summarizeRound,
  summarizeWorkplaces,
  type LatestResult,
} from "./aggregate";

const person = (workplaceId: string, digital: "below_basic" | "intermediate"): LatestResult => ({
  workplaceIds: [workplaceId],
  scores: { 1: digital },
});

describe("latestPerParticipant", () => {
  it("keeps only the newest attempt of each person", () => {
    const rows = [
      { participantId: "a", n: 3 },
      { participantId: "b", n: 2 },
      { participantId: "a", n: 1 },
    ];
    expect(latestPerParticipant(rows).map((r) => r.n)).toEqual([3, 2]);
  });
});

describe("summarizeRound", () => {
  it("hides a round with fewer than 5 finished people", () => {
    const s = summarizeRound([person("w", "below_basic"), person("w", "intermediate")]);
    expect(s).toEqual({ respondents: 2, suppressed: true, needSupportPct: {} });
  });
  it("gives the share needing support per area", () => {
    const results = [...Array(2)].map(() => person("w", "below_basic")).concat(
      [...Array(3)].map(() => person("w", "intermediate")),
    );
    const s = summarizeRound(results);
    expect(s.suppressed).toBe(false);
    expect(s.needSupportPct[1]).toBe(40);
    expect(s.needSupportPct[2]).toBeUndefined(); // area not measured
  });
});

describe("summarizeWorkplaces", () => {
  it("suppresses small groups without revealing their size", () => {
    const [w] = summarizeWorkplaces([{ id: "w", name: "W" }], [person("w", "below_basic")]);
    expect(w).toMatchObject({ suppressed: true, respondents: null });
  });
});

describe("summarizeAreaLevels", () => {
  it("suppresses rounds below minGroupSize", () => {
    expect(summarizeAreaLevels([person("w", "below_basic"), person("w", "intermediate")])).toEqual({});
  });

  it("distributes percentages summing to 100 using largest remainder and omits unmeasured areas", () => {
    const results: LatestResult[] = [
      { workplaceIds: ["w"], scores: { 1: "below_basic", 2: "basic" } },
      { workplaceIds: ["w"], scores: { 1: "basic", 2: "basic" } },
      { workplaceIds: ["w"], scores: { 1: "intermediate", 2: "intermediate" } },
      { workplaceIds: ["w"], scores: { 1: "advanced", 2: "intermediate" } },
      { workplaceIds: ["w"], scores: { 1: "highly_advanced" } },
      { workplaceIds: ["w"], scores: { 1: "intermediate" } },
      { workplaceIds: ["w"], scores: { 1: "basic" } },
    ];
    const dist = summarizeAreaLevels(results);
    expect(dist[2]).toBeUndefined(); // only 4 measured in area 2
    const area1 = dist[1]!;
    const sum = Object.values(area1).reduce((a, b) => a + b, 0);
    expect(sum).toBe(100);
    expect(area1).toEqual({
      below_basic: 14,
      basic: 29,
      intermediate: 29,
      advanced: 14,
      highly_advanced: 14,
    });
  });
});

describe("readyFromNeedSupport", () => {
  it("converts need-support percentages to ready percentages and preserves omitted areas", () => {
    expect(readyFromNeedSupport({ 1: 40, 2: 0, 4: 100 })).toEqual({ 1: 60, 2: 100, 4: 0 });
  });
});

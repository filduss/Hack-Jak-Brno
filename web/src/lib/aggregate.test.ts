import { describe, expect, it } from "vitest";
import { latestPerParticipant, summarizeRound, summarizeWorkplaces, type LatestResult } from "./aggregate";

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

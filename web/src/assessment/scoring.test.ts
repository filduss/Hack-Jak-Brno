import { describe, expect, it } from "vitest";
import { recommendCourses } from "./courses";
import { scoreAreas, scoreAreasDetailed } from "./scoring";

const a = (seq: number, area: number, level: string, outcome: string) => ({ seq, area, level, outcome });

describe("scoreAreas", () => {
  it("highest level passed: pass L2, pass L3, fail L4 -> advanced", () => {
    const s = scoreAreas([a(0, 1, "intermediate", "pass"), a(1, 1, "advanced", "pass"), a(2, 1, "highly_advanced", "fail")]);
    expect(s).toEqual({ 1: "advanced" });
  });

  it("round-shaped history: A1 pass L1..L2 fail L3, A2 fail L1", () => {
    const s = scoreAreas([
      a(0, 1, "basic", "pass"),
      a(1, 2, "basic", "fail"),
      a(2, 1, "intermediate", "pass"),
      a(3, 1, "advanced", "fail"),
    ]);
    expect(s).toEqual({ 1: "intermediate", 2: "below_basic" });
  });

  it("fail L2 then fail L1 -> below basic", () => {
    expect(scoreAreas([a(0, 4, "intermediate", "fail"), a(1, 4, "basic", "fail")])).toEqual({ 4: "below_basic" });
  });

  it("ok counts as solved", () => {
    expect(scoreAreas([a(0, 2, "intermediate", "ok"), a(1, 2, "intermediate", "ok")])).toEqual({ 2: "intermediate" });
  });

  it("replays answers in seq order, not array order", () => {
    // shown: L2 pass, L3 fail, L2 pass -> intermediate (bracketed), normal confidence
    const rows = [a(2, 3, "intermediate", "pass"), a(0, 3, "intermediate", "pass"), a(1, 3, "advanced", "fail")];
    expect(scoreAreasDetailed(rows)).toEqual({ 3: { level: "intermediate", confidence: "normal" } });
  });

  it("one answer only -> low confidence", () => {
    expect(scoreAreasDetailed([a(0, 5, "intermediate", "pass")])[5]?.confidence).toBe("low");
  });

  it("leaves unmeasured areas out", () => {
    expect(Object.keys(scoreAreas([a(0, 1, "basic", "pass")]))).toEqual(["1"]);
  });

  it("reads old placeholder outcomes", () => {
    expect(scoreAreas([{ area: 1, level: "intermediate", outcome: "correct" }])).toEqual({ 1: "intermediate" });
    expect(scoreAreas([{ area: 2, level: "intermediate", outcome: "wrong" }])).toEqual({ 2: "below_basic" });
    expect(scoreAreas([{ area: 3, level: "intermediate", outcome: "partially_correct" }])).toEqual({ 3: "intermediate" });
  });
});

describe("recommendCourses", () => {
  it("skips areas at advanced or highly advanced", () => {
    const courses = recommendCourses({ 1: "highly_advanced", 2: "advanced", 3: "basic", 4: "below_basic" });
    expect(courses.map((c) => c.area)).toEqual([4, 3]);
  });
});

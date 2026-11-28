import { describe, expect, it } from "vitest";
import { judgeTry } from "../../engine/outcome";
import { VARIANTS } from "./variants";
import { score } from "./score";

describe("A1-L3 score (variant 0)", () => {
  it.each([
    [["s2", "s4"], 1],
    [["s2", "s4", "s1"], 0.75],
    [["s2"], 0.5],
    [[], 0],
    [["s1", "s2", "s3", "s4", "s5"], 0.25],
    [["s1", "s3"], 0],
  ] as [string[], number][])("marked %j → %d", (marked, expected) => {
    expect(score({ marked }, VARIANTS[0]).score).toBeCloseTo(expected);
  });
  it("judges missing hit or false positive as retry, exact set as solved", () => {
    expect(judgeTry(score({ marked: ["s2"] }, VARIANTS[0]))).toBe("retry");
    expect(judgeTry(score({ marked: ["s2", "s4", "s1"] }, VARIANTS[0]))).toBe("retry");
    expect(judgeTry(score({ marked: ["s2", "s4"] }, VARIANTS[0]))).toBe("solved");
  });
  it("every variant has exactly two wrong sentences, each pointing at an existing row", () => {
    for (const v of VARIANTS) {
      expect(v.sentences.filter((s) => s.wrong)).toHaveLength(2);
      for (const s of v.sentences) expect(v.rows.some((r) => r.id === s.rowId)).toBe(true);
    }
  });
});

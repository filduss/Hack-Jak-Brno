import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score, tokenize } from "./score";

describe("A3-L1 score (variant 0)", () => {
  it.each([
    [["2-1"], 1],
    [["2-0", "2-1"], 0.6],
    [["2-0", "2-1", "2-2", "2-3", "2-4"], 0.4],
    [["3-3"], 0.1],
    [[], 0],
  ] as [string[], number][])("bold %j → %d", (bold, expected) => {
    expect(score({ ...initialState(), bold }, VARIANTS[0]).score).toBe(expected);
  });
  it("target token of every variant starts with the target word", () => {
    for (const v of VARIANTS) {
      expect(tokenize(v.lines).find((t) => t.id === v.targetTokenId)?.text.startsWith(v.targetWord)).toBe(true);
    }
  });
});

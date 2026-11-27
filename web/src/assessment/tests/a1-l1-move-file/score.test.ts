import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score } from "./score";

describe("A1-L1 score (variant 0)", () => {
  it.each([
    ["a", 1],
    ["b", 0.25],
    ["c", 0],
    [null, 0],
  ] as const)("movedTo %s → %d", (movedTo, expected) => {
    expect(score({ ...initialState(), movedTo }, VARIANTS[0]).score).toBe(expected);
  });
  it("every variant has exactly one correct and one look-alike folder", () => {
    for (const v of VARIANTS) {
      expect(v.folders.filter((f) => f.kind === "correct")).toHaveLength(1);
      expect(v.folders.filter((f) => f.kind === "lookalike")).toHaveLength(1);
    }
  });
});

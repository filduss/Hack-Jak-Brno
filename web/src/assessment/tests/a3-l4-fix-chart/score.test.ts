import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, problemsIn, score, type Settings } from "./score";

const run = (vi: number, over: Partial<Settings>) => {
  const v = VARIANTS[vi];
  return score({ settings: { ...v.initial, ...over }, inserted: false }, v).score;
};

describe("problemsIn(initial) matches the keyed problems", () => {
  it.each(VARIANTS.map((v, i) => [i, v] as const))("variant %i", (_i, v) => {
    expect([...problemsIn(v.initial, v)].sort()).toEqual([...v.problems].sort());
  });
});

describe("A3-L4 score", () => {
  it.each([
    [0, { type: "bar", yMin: "zero", sort: "chrono" }, 1],
    [0, { type: "bar", yMin: "zero", sort: "value" }, 0.5],
    [0, { type: "line", yMin: "auto", sort: "chrono" }, 1],
    [0, { type: "pie", yMin: "auto", sort: "chrono" }, 0.5],
    [0, {}, 0],
    [1, { type: "line", sort: "chrono", title: "Doba čekání, 2026" }, 1],
    [1, { type: "bar", yMin: "auto", sort: "chrono", title: "Doba čekání, 2026" }, 0.5],
    [1, { type: "bar", yMin: "zero", sort: "chrono", title: "Doba čekání, 2026" }, 1],
    [2, { type: "bar", yMin: "zero", title: "Úplnost dokumentace, 2026" }, 1],
  ] as [number, Partial<Settings>, number][])("variant %i %j → %d", (vi, over, expected) => {
    expect(run(vi, over)).toBeCloseTo(expected);
  });
  it("initial state of every variant scores 0", () => {
    for (const v of VARIANTS) expect(score(initialState(v), v).score).toBe(0);
  });
});

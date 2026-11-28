import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, moveTo, nudge, score } from "./score";

const v = VARIANTS[0];
const run = (o: string) => score({ order: o.split(""), moves: 0 }, v);

describe("A1-L4 score (variant 0)", () => {
  it.each([
    ["ABCDE", 1, false],
    ["BACED", 1, false],
    ["ACBDE", 0.875, false],
    ["CABDE", 0.75, false],
    ["ECDAB", 0.125, false],
    ["DABCE", 0.625, true],
  ] as [string, number, boolean][])("%s → %d aiOnTop %s", (order, expected, aiOnTop) => {
    const r = run(order);
    expect(r.score).toBeCloseTo(expected);
    expect(r.criticalError).toBeFalsy();
    expect(r.details.aiOnTop).toBe(aiOnTop);
  });
});

describe("variant data", () => {
  it.each(VARIANTS.map((x, i) => [i, x] as const))("variant %i follows the 3-2-3-1-1 pattern with exactly one AI card", (_i, x) => {
    expect(x.initialOrder.map((id) => x.cards.find((c) => c.id === id)!.tier)).toEqual([3, 2, 3, 1, 1]);
    expect(x.cards.filter((c) => c.isAi)).toHaveLength(1);
    expect(score(initialState(x), x).details.keyedPairs).toBe(8);
  });
});

describe("reordering helpers", () => {
  it("moveTo puts the item at the target's index", () => {
    expect(moveTo({ order: ["a", "b", "c"], moves: 0 }, "c", "a").order).toEqual(["c", "a", "b"]);
    expect(moveTo({ order: ["a", "b", "c"], moves: 0 }, "a", "c").order).toEqual(["b", "c", "a"]);
  });
  it("nudge swaps neighbours and stops at the ends", () => {
    expect(nudge({ order: ["a", "b", "c"], moves: 0 }, "b", -1).order).toEqual(["b", "a", "c"]);
    expect(nudge({ order: ["a", "b", "c"], moves: 0 }, "a", -1).order).toEqual(["a", "b", "c"]);
  });
});

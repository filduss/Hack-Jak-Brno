import { describe, expect, it } from "vitest";
import { judgeTry } from "../../engine/outcome";
import { VARIANTS } from "./variants";
import { initialState, moveTo, nudge, score } from "./score";

const v = VARIANTS[0];
const run = (o: string) => score({ order: o.split(""), moves: 0 }, v);

describe("A1-L4 score (variant 0)", () => {
  it.each([
    ["ABCD", 1, false],
    ["BACD", 5 / 6, false],
    ["ABDC", 5 / 6, false],
    ["CABD", 4 / 6, true],
    ["DCBA", 0, false],
  ] as [string, number, boolean][])("%s → %d aiOnTop %s", (order, expected, aiOnTop) => {
    const r = run(order);
    expect(r.score).toBeCloseTo(expected);
    expect(r.criticalError).toBeFalsy();
    expect(r.details.aiOnTop).toBe(aiOnTop);
  });
  it("only the exact order is solved", () => {
    expect(judgeTry(run("ABCD"))).toBe("solved");
    expect(judgeTry(run("ABDC"))).toBe("retry");
  });
});

describe("variant data", () => {
  it.each(VARIANTS.map((x, i) => [i, x] as const))("variant %i: one card per tier and kind, not sorted at start", (_i, x) => {
    expect(x.cards.map((c) => c.tier).sort()).toEqual([1, 2, 3, 4]);
    expect(new Set(x.cards.map((c) => c.kind)).size).toBe(4);
    expect(x.cards.filter((c) => c.isAi)).toHaveLength(1);
    expect(score(initialState(x), x).score).toBeLessThan(0.5);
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

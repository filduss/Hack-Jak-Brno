import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { CORRECT, initialState, resultOf, score, type FormulaId } from "./score";

const v = VARIANTS[0];

describe("A3-L3 sum-formula score", () => {
  it.each(v.formulas.map((f) => f.id))("%s", (id: FormulaId) => expect(score({ choice: id }, v).score).toBe(id === CORRECT ? 1 : 0));
  it("no choice → 0", () => expect(score(initialState(), v).score).toBe(0));
  it("the right formula is not listed first", () => expect(v.formulas[0].id).not.toBe(CORRECT));
  it("every option gives a different number in the total cell", () => {
    const results = v.formulas.map((f) => resultOf(f.id, v));
    expect(new Set(results).size).toBe(results.length);
    expect(resultOf("sumRange", v)).toBe(v.rows.reduce((a, r) => a + r.qty, 0));
  });
});

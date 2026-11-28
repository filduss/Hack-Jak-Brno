import { describe, expect, it } from "vitest";
import { ADMIN, CLINICAL, getVariant } from "./variants";
import { applyFill, applyRule, columnSelection, expectedRows, initialState, parseNum, score, selectCell, type State } from "./score";

const v = CLINICAL[0];
const withSel = (sel: State["selection"]): State => ({ ...initialState(), selection: sel });

describe("A3-L4 conditional formatting", () => {
  it("rule > 38 on the whole value column → 1", () => {
    expect(score(applyRule(withSel(columnSelection(v, "C")), "gt", 38), v).score).toBe(1);
  });
  it("an equivalent rule (≥ 38,1 as 'mezi 38,1 a 45') also counts", () => {
    expect(score(applyRule(withSel(columnSelection(v, "C")), "between", 38.1, 45), v).score).toBe(1);
  });
  it("the right highlight on part of the column → 0.5 (new rows would not highlight)", () => {
    expect(score(applyRule(withSel({ col: "C", from: 1, to: 9 }), "gt", 38), v).score).toBe(0.5);
  });
  it("wrong operator or threshold → 0", () => {
    expect(score(applyRule(withSel(columnSelection(v, "C")), "lt", 38), v).score).toBe(0);
    expect(score(applyRule(withSel(columnSelection(v, "C")), "gt", 37), v).score).toBe(0);
  });
  it("a rule on another column → 0", () => {
    expect(score(applyRule(withSel(columnSelection(v, "B")), "gt", 38), v).score).toBe(0);
  });
  it("manual fill alone → 0", () => {
    const s = applyFill(withSel(columnSelection(v, "C")));
    expect(s.manualFill).toHaveLength(10);
    expect(score(s, v).score).toBe(0);
  });
  it("a new rule replaces the old one", () => {
    const s = applyRule(applyRule(withSel(columnSelection(v, "C")), "lt", 38), "gt", 38);
    expect(score(s, v).score).toBe(1);
    expect(s.rulesApplied).toBe(2);
  });
  it("no selection or no number → nothing applied", () => {
    expect(applyRule(initialState(), "gt", 38).rule).toBeNull();
    expect(applyRule(withSel(columnSelection(v, "C")), "gt", parseNum("")).rule).toBeNull();
  });
  it("shift-click extends within a column", () => {
    expect(selectCell(selectCell(null, "C", 2, false), "C", 7, true)).toEqual({ col: "C", from: 2, to: 7 });
    expect(selectCell(selectCell(null, "C", 2, false), "B", 7, true)).toEqual({ col: "B", from: 7, to: 7 });
  });
  it("parses Czech decimals", () => {
    expect(parseNum("38,5")).toBe(38.5);
    expect(parseNum(" 38 ")).toBe(38);
  });
});

describe("A3-L4 variants", () => {
  it("role skins", () => {
    expect(getVariant(1, "administrative").skin).toBe("admin");
    expect(getVariant(1, "medical").skin).toBe("clinical");
  });
  it.each([...CLINICAL, ...ADMIN].map((x, i) => [i, x] as const))("variant %i: 10 rows, 4 highlighted, none at the threshold", (_i, x) => {
    expect(x.rows).toHaveLength(10);
    expect(expectedRows(x)).toHaveLength(4);
    expect(x.rows.some((r) => r.value === x.threshold)).toBe(false);
  });
});

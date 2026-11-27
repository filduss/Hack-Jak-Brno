import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score, toggle, type OptionId } from "./score";

const run = (ticked: OptionId[], criticalAtMs: number | null) => score({ ticked, criticalAtMs });

describe("A4-L4 score", () => {
  it.each([
    [["deny", "report", "changePwd"], null, 1, false],
    [["deny", "report", "changePwd", "verify"], null, 1, false],
    [["deny", "report"], null, 2 / 3, false],
    [["deny"], null, 1 / 3, false],
    [["deny", "report", "ignore"], null, 1 / 3, false],
    [["deny", "report", "changePwd"], 1200, 1, true],
    [["approve"], 800, 0, true],
  ] as [OptionId[], number | null, number, boolean][])("%j critical@%s → %d / %s", (ticked, at, expected, critical) => {
    const r = run(ticked, at);
    expect(r.score).toBeCloseTo(expected);
    expect(r.criticalError).toBe(critical);
  });
});

describe("toggle", () => {
  it("approve and deny are exclusive", () => {
    let s = toggle(initialState(), "deny", true, 10);
    s = toggle(s, "approve", true, 20);
    expect(s.ticked).toEqual(["approve"]);
    s = toggle(s, "deny", true, 30);
    expect(s.ticked).toEqual(["deny"]);
  });
  it("criticalAtMs is set once and never cleared", () => {
    let s = toggle(initialState(), "approve", true, 500);
    s = toggle(s, "approve", false, 900);
    s = toggle(s, "shareCode", true, 1000);
    expect(s.criticalAtMs).toBe(500);
    expect(score(s).criticalError).toBe(true);
  });
  it("variants list each of the 7 options exactly once", () => {
    for (const v of VARIANTS) expect([...v.optionOrder].sort()).toEqual(["approve", "changePwd", "deny", "ignore", "report", "shareCode", "verify"]);
  });
});

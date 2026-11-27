import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score, VALUE, type ActionId } from "./score";

describe("A4-L1 score", () => {
  it.each(Object.entries(VALUE) as [ActionId, number][])("%s → %d", (action, expected) => {
    expect(score({ ...initialState(), action }).score).toBe(expected);
  });
  it("no action → 0", () => expect(score(initialState()).score).toBe(0));
  it("every variant lists the five start-menu actions", () => {
    for (const v of VARIANTS) expect([...v.menuOrder].sort()).toEqual(["lock", "logout", "restart", "shutdown", "sleep"]);
  });
});

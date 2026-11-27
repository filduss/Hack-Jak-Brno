import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score, VALUE } from "./score";

describe("A5-L1 score", () => {
  it.each(Object.entries(VALUE) as [keyof typeof VALUE, number][])("%s → %d", (result, expected) => {
    expect(score({ ...initialState(VARIANTS[0]), result }).score).toBe(expected);
  });
  it("no result → 0", () => expect(score(initialState(VARIANTS[0])).score).toBe(0));
  it("default printer is the offline one in every variant", () => {
    for (const v of VARIANTS) expect(v.printers.find((p) => p.id === v.defaultId)?.kind).toBe("offline");
  });
});

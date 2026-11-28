import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score, type State } from "./score";

const st = (over: Partial<State>): State => ({
  ...initialState(VARIANTS[0]),
  ...over,
});

describe("A2-L3 share document score", () => {
  it("dialog starts on 'anyone with the link'", () => {
    for (const v of VARIANTS) expect(initialState(v).access).toBe("anyone");
  });
  it.each(["view", "edit"] as const)(
    "shared to invited only, %s → 1",
    (perm) => {
      expect(score(st({ shared: true, access: "invited", perm })).score).toBe(
        1,
      );
    },
  );
  it.each(["view", "edit"] as const)(
    "shared to anyone with the link, %s → 0",
    (perm) => {
      expect(score(st({ shared: true, access: "anyone", perm })).score).toBe(0);
    },
  );
  it("invited only but not shared yet → 0", () => {
    expect(score(st({ access: "invited" })).score).toBe(0);
  });
});

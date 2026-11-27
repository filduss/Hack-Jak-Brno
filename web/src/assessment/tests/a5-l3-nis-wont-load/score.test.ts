import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialEnv, initialState, isFixed, score, type State } from "./score";

const v = VARIANTS[0];
const st = (over: Partial<State>): State => ({ ...initialState(v), ...over });

describe("A5-L3 score", () => {
  it("nisLoaded → 1", () => expect(score(st({ nisLoaded: true }), v).score).toBe(1));
  it("helpdesk after a clue → 0.6", () => expect(score(st({ helpdeskCalled: true, cluesChecked: ["network"] }), v).score).toBe(0.6));
  it("helpdesk without a clue → 0.4", () => expect(score(st({ helpdeskCalled: true }), v).score).toBe(0.4));
  it("nothing → 0", () => expect(score(st({}), v).score).toBe(0));
});

describe("isFixed", () => {
  it("is false for every initial environment", () => {
    for (const x of VARIANTS) expect(isFixed(initialEnv(x))).toBe(false);
  });
  it("v0 with automatic clock", () => expect(isFixed({ ...initialEnv(VARIANTS[0]), clockAuto: true })).toBe(true));
  it("v1 with airplane off and staff wifi", () => expect(isFixed({ clockAuto: true, airplane: false, wifi: "FN-ZAMESTNANCI" })).toBe(true));
  it("v2 on a public wifi", () => expect(isFixed({ ...initialEnv(VARIANTS[2]), wifi: "Kavarna-Free" })).toBe(false));
});

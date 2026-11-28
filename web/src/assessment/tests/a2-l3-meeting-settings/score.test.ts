import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, removedColleagues, score, type State } from "./score";

const st = (vi: number, over: Partial<State>): State => ({ ...initialState(VARIANTS[vi]), ...over });

describe("A2-L3 score", () => {
  it("v0 all four fixed → 1", () => {
    expect(score(st(0, { link: "invited", recording: false, ai: "off", participants: ["p1", "p2"] }), VARIANTS[0]).score).toBe(1);
  });
  it("v0 private address kept → 0.75", () => {
    expect(score(st(0, { link: "invited", recording: false, ai: "consent" }), VARIANTS[0]).score).toBe(0.75);
  });
  it("v0 only link fixed → 0.25", () => {
    expect(score(st(0, { link: "invited" }), VARIANTS[0]).score).toBe(0.25);
  });
  it("v1 (recording initially off) link + ai + remove fixed → 1 with 3 keyed", () => {
    const r = score(st(1, { link: "invited", ai: "off", participants: ["p1", "p2"] }), VARIANTS[1]);
    expect(r.score).toBe(1);
    expect(r.details.keyed).toBe(3);
  });
  it("v1 same but the user turned recording on → 0.75 with 4 keyed", () => {
    const r = score(st(1, { link: "invited", ai: "off", participants: ["p1", "p2"], recording: true }), VARIANTS[1]);
    expect(r.score).toBe(0.75);
    expect(r.details.keyed).toBe(4);
  });
  it("v2 ai left at consent counts as safe", () => {
    const r = score(st(2, { link: "invited", recording: false, participants: ["p1", "p3"] }), VARIANTS[2]);
    expect(r.score).toBe(1);
  });
  it("removing a colleague who belongs to the meeting is not solved", () => {
    const r = score(st(0, { link: "invited", recording: false, ai: "off", participants: ["p2"] }), VARIANTS[0]);
    expect(r.score).toBeLessThan(1);
    expect(removedColleagues(st(0, { participants: ["p2"] }), VARIANTS[0]).map((p) => p.id)).toEqual(["p1"]);
  });
  it("cancelled → 0", () => expect(score(st(0, { cancelled: true }), VARIANTS[0]).score).toBe(0));
  it("every external address uses .example", () => {
    for (const v of VARIANTS) for (const p of v.participants.filter((x) => x.external)) expect(p.label).toContain(".example");
  });
});

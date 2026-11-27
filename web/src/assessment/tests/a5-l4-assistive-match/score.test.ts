import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { assign, initialState, score, unassign, type State } from "./score";

const v = VARIANTS[0];
const st = (a: Record<string, string[]>): State => ({ assigned: { p1: [], p2: [], p3: [], ...a } });

describe("A5-L4 score (variant 0)", () => {
  it.each([
    [{ p1: ["dictation"], p2: ["aiChecked"], p3: ["magnifier"] }, 1],
    [{ p1: ["dictation"], p2: ["aiChecked"] }, 2 / 3],
    [{ p1: ["dictation"], p2: ["aiChecked", "aiUnchecked"], p3: ["reader"] }, 2.5 / 3],
    [{ p1: ["dark"], p2: ["aiUnchecked"], p3: ["dark"] }, 0],
    [{}, 0],
  ] as [Record<string, string[]>, number][])("%j → %d", (a, expected) => {
    expect(score(st(a), v).score).toBeCloseTo(expected);
  });
});

describe("assign / unassign", () => {
  it("copies a tool onto several profiles and ignores duplicates", () => {
    let s = assign(initialState(v), "p1", "dark");
    s = assign(s, "p2", "dark");
    s = assign(s, "p1", "dark");
    expect(s.assigned).toEqual({ p1: ["dark"], p2: ["dark"], p3: [] });
  });
  it("a third tool drops the oldest", () => {
    let s = initialState(v);
    for (const t of ["dictation", "templates", "dark"]) s = assign(s, "p1", t);
    expect(s.assigned.p1).toEqual(["templates", "dark"]);
  });
  it("unassign removes one tool", () => {
    expect(unassign(st({ p1: ["dictation", "dark"] }), "p1", "dark").assigned.p1).toEqual(["dictation"]);
  });
  it("every profile has a correct tool that exists in the palette", () => {
    for (const x of VARIANTS) {
      const ids = x.tools.map((t) => t.id);
      expect(ids).toHaveLength(7);
      for (const p of x.profiles) for (const t of [...p.correct, ...p.wrong]) expect(ids).toContain(t);
    }
  });
});

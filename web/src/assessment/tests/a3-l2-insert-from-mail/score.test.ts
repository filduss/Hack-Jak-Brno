import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { canPaste, initialState, score, slotsOf, step, type Action, type State } from "./score";

const v = VARIANTS[0];
const run = (s: State, ...as: Action[]) => as.reduce(step, s);
const put = (s: State, p: string, slot: string) => run(s, { type: "select", id: p }, { type: "copy" }, { type: "focus", slot }, { type: "paste" });

describe("A3-L2 insert from mail", () => {
  it("both paragraphs in place → 1", () => {
    expect(score(put(put(initialState(v), "p1", "kdy"), "p3", "sebou"), v).score).toBe(1);
  });
  it("swapped → 0, one right → 0.5", () => {
    expect(score(put(put(initialState(v), "p3", "kdy"), "p1", "sebou"), v).score).toBe(0);
    expect(score(put(initialState(v), "p1", "kdy"), v).score).toBe(0.5);
  });
  it("pasting again replaces the slot", () => {
    const s = put(put(initialState(v), "p2", "kdy"), "p1", "kdy");
    expect(s.placement.kdy).toBe("p1");
    expect(s.pastes).toBe(2);
  });
  it("cannot paste without a copy or into a written section", () => {
    expect(canPaste(run(initialState(v), { type: "focus", slot: "kdy" }))).toBe(false);
    const s = run(initialState(v), { type: "select", id: "p1" }, { type: "copy" }, { type: "focus", slot: "uvod" }, { type: "paste" });
    expect(s.pastes).toBe(0);
  });
  it("selecting alone does not copy", () => {
    expect(run(initialState(v), { type: "select", id: "p1" }).clipboard).toBeNull();
  });
});

describe("A3-L2 variants", () => {
  it.each(VARIANTS.map((x, i) => [i, x] as const))("variant %i: 2 slots, each filled by exactly one paragraph", (_i, x) => {
    const slots = slotsOf(x);
    expect(slots).toHaveLength(2);
    for (const id of slots) expect(x.paragraphs.filter((p) => p.slot === id)).toHaveLength(1);
    expect(x.paragraphs.filter((p) => !p.slot).length).toBeGreaterThanOrEqual(3);
  });
});

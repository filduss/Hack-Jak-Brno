import { describe, expect, it } from "vitest";
import { ADMIN, CLINICAL, getVariant } from "./variants";
import { canPaste, initialState, score, slotsOf, step, type Action, type State } from "./score";

const v = CLINICAL[0];
const run = (s: State, ...as: Action[]) => as.reduce(step, s);
const put = (s: State, p: string, slot: string) => run(s, { type: "select", id: p }, { type: "copy" }, { type: "focus", slot }, { type: "paste" });

describe("A3-L2 insert from mail", () => {
  it("both paragraphs in place → 1", () => {
    const s = put(put(initialState(v), "p1", "zaver"), "p3", "doporuceni");
    expect(score(s, v).score).toBe(1);
  });
  it("swapped → 0, one right → 0.5", () => {
    expect(score(put(put(initialState(v), "p3", "zaver"), "p1", "doporuceni"), v).score).toBe(0);
    expect(score(put(initialState(v), "p1", "zaver"), v).score).toBe(0.5);
  });
  it("pasting again replaces the slot", () => {
    const s = put(put(initialState(v), "p2", "zaver"), "p1", "zaver");
    expect(s.placement.zaver).toBe("p1");
    expect(s.pastes).toBe(2);
  });
  it("cannot paste without a copy or into a written section", () => {
    expect(canPaste(run(initialState(v), { type: "focus", slot: "zaver" }))).toBe(false);
    const s = run(initialState(v), { type: "select", id: "p1" }, { type: "copy" }, { type: "focus", slot: "dg" }, { type: "paste" });
    expect(s.pastes).toBe(0);
  });
  it("selecting alone does not copy", () => {
    expect(run(initialState(v), { type: "select", id: "p1" }).clipboard).toBeNull();
  });
});

describe("A3-L2 variants", () => {
  it("role skins", () => {
    expect(getVariant(0, "administrative").skin).toBe("admin");
    expect(getVariant(0, "nonmedical").skin).toBe("clinical");
  });
  it.each([...CLINICAL, ...ADMIN].map((x, i) => [i, x] as const))("variant %i: 2 slots, each filled by exactly one paragraph", (_i, x) => {
    const slots = slotsOf(x);
    expect(slots).toHaveLength(2);
    for (const id of slots) expect(x.paragraphs.filter((p) => p.slot === id)).toHaveLength(1);
    expect(x.paragraphs.filter((p) => !p.slot).length).toBeGreaterThanOrEqual(3);
  });
});

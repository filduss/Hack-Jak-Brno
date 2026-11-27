import { describe, expect, it } from "vitest";
import { ADMIN, CLINICAL, getVariant } from "./variants";
import { initialState, place, score, type State } from "./score";

const v = CLINICAL[0];
const st = (p: Record<string, string | null>): State => ({ placement: p, changes: 0 });

describe("A3-L2 score (clinical v0)", () => {
  it.each([
    [{ n1: "S", n2: "B", n3: "A", n4: "R" }, 1],
    [{ n1: "S", n2: "B", n3: "R", n4: "A" }, 0.5],
    [{ n1: "S", n2: "B", n3: "A", n4: null }, 0.75],
    [{ n1: null, n2: null, n3: null, n4: null }, 0],
  ] as [Record<string, string | null>, number][])("%j → %d", (p, expected) => {
    expect(score(st(p), v).score).toBe(expected);
  });
});

describe("variants and skins", () => {
  it("role skin", () => {
    expect(getVariant(0, "admin").skin).toBe("admin");
    expect(getVariant(0, "other").skin).toBe("admin");
    expect(getVariant(0, "nurse").skin).toBe("clinical");
    expect(getVariant(0, "doctor").skin).toBe("clinical");
  });
  it("each snippet maps to a distinct existing field", () => {
    for (const x of [...CLINICAL, ...ADMIN]) {
      expect(new Set(x.snippets.map((s) => s.field)).size).toBe(4);
      for (const s of x.snippets) expect(x.fields.some((f) => f.id === s.field)).toBe(true);
    }
  });
  it("place swaps an occupied field", () => {
    const s = place(place(initialState(v), "n1", "S"), "n2", "S");
    expect(s.placement.n1).toBeNull();
    expect(s.placement.n2).toBe("S");
  });
});

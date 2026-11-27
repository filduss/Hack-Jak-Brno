import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, mismatches, score, type State } from "./score";

const solved = (vi: number): State => {
  const v = VARIANTS[vi];
  return { perms: { ...v.initial.perms, ...v.key.perms }, expiry: { ...v.initial.expiry, ...v.key.expiry }, publicLink: false, saved: false };
};

describe("A2-L4 score", () => {
  it("v0 all correct → 1", () => {
    const r = score(solved(0), VARIANTS[0]);
    expect(r.score).toBe(1);
    expect(r.criticalError).toBe(false);
  });
  it("v0 all correct except expiry → 0.8", () => {
    expect(score({ ...solved(0), expiry: { ven: "none" } }, VARIANTS[0]).score).toBeCloseTo(0.8);
  });
  it("v0 initial → 0 and critical", () => {
    const r = score(initialState(VARIANTS[0]), VARIANTS[0]);
    expect(r.score).toBe(0);
    expect(r.criticalError).toBe(true);
  });
  it("v0 roles and expiry right, link still on → 0.8, not critical", () => {
    const r = score({ ...solved(0), publicLink: true }, VARIANTS[0]);
    expect(r.score).toBeCloseTo(0.8);
    expect(r.criticalError).toBe(false);
  });
  it("v2 all correct → 1 with 6 keyed", () => {
    const r = score(solved(2), VARIANTS[2]);
    expect(r.score).toBe(1);
    expect(r.details.keyed).toBe(6);
  });
  it("v1 initial → 0, not critical (vendor key is comment)", () => {
    const r = score(initialState(VARIANTS[1]), VARIANTS[1]);
    expect(r.score).toBe(0);
    expect(r.criticalError).toBe(false);
  });
  it("mismatches shrinks as things are fixed", () => {
    expect(mismatches(initialState(VARIANTS[0]), VARIANTS[0]).size).toBe(5);
    expect(mismatches(solved(0), VARIANTS[0]).size).toBe(0);
  });
});

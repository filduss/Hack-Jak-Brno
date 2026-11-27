import { describe, expect, it } from "vitest";
import { pickVariant } from "./variants";

describe("pickVariant", () => {
  it("never returns a used variant while free ones exist", () => {
    for (let seed = 0; seed < 50; seed++) {
      expect(pickVariant("t", 3, new Set([0, 2]), seed)).toBe(1);
    }
  });
  it("returns something in range when all are used", () => {
    const v = pickVariant("t", 3, new Set([0, 1, 2]), 9);
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(3);
  });
  it("is deterministic", () => {
    expect(pickVariant("t", 5, new Set([1]), 123)).toBe(pickVariant("t", 5, new Set([1]), 123));
  });
});

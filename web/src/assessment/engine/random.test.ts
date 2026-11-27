import { describe, expect, it } from "vitest";
import { hashString, seededShuffle } from "./random";

describe("random", () => {
  const items = [1, 2, 3, 4, 5, 6, 7, 8];
  it("same seed gives the same shuffle", () => {
    expect(seededShuffle(items, 42)).toEqual(seededShuffle(items, 42));
  });
  it("different seeds usually differ", () => {
    const orders = new Set([1, 2, 3, 4, 5].map((s) => seededShuffle(items, s).join()));
    expect(orders.size).toBeGreaterThan(1);
  });
  it("keeps all elements and does not mutate the input", () => {
    const out = seededShuffle(items, 7);
    expect([...out].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it("hashes differ", () => {
    expect(hashString("a")).not.toBe(hashString("b"));
  });
});

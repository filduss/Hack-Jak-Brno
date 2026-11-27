import { describe, expect, it } from "vitest";
import { classifyOutcome, effectiveScore } from "./outcome";
import type { Outcome } from "../test-types";

type Row = [score: number, critical: boolean, duration: number, timedOut: boolean, help: boolean, expected: Outcome];
const rows: Row[] = [
  [1, false, 10_000, false, false, "pass"],
  [1, false, 25_000, false, false, "ok"],
  [1, false, 30_000, true, false, "ok"],
  [0.8, false, 5_000, false, false, "pass"],
  [0.79, false, 5_000, false, false, "ok"],
  [0.5, false, 5_000, false, false, "ok"],
  [0.49, false, 5_000, false, false, "fail"],
  [1, true, 5_000, false, false, "fail"],
  [effectiveScore(1, true), false, 5_000, false, true, "ok"],
  [effectiveScore(0.75, true), false, 5_000, false, true, "fail"],
];

describe("classifyOutcome", () => {
  it.each(rows)("score %s critical %s duration %s timedOut %s help %s → %s", (score, criticalError, durationMs, timedOut, helpUsed, expected) => {
    expect(classifyOutcome({ score, criticalError, durationMs, timedOut, passTimeMs: 20_000, helpUsed })).toBe(expected);
  });
});

describe("effectiveScore", () => {
  it("applies the help factor", () => {
    expect(effectiveScore(1, true)).toBeCloseTo(0.6);
    expect(effectiveScore(0.75, true)).toBeCloseTo(0.45);
  });
  it("clamps and sanitises", () => {
    expect(effectiveScore(1.4, false)).toBe(1);
    expect(effectiveScore(Number.NaN, false)).toBe(0);
  });
});

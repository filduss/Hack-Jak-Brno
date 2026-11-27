import { describe, expect, it } from "vitest";
import { nextLevel, shouldStopArea } from "./staircase";
import type { StepResult } from "./estimate";
import type { Level, Outcome } from "../test-types";

const h = (s: string): StepResult[] =>
  s ? s.split(",").map((p) => { const [l, o] = p.trim().split(":"); return { level: Number(l) as Level, outcome: o as Outcome }; }) : [];

describe("nextLevel", () => {
  it("moves along the staircase", () => {
    expect(nextLevel(2, "pass")).toBe(3);
    expect(nextLevel(4, "pass")).toBe(4);
    expect(nextLevel(2, "ok")).toBe(2);
    expect(nextLevel(2, "fail")).toBe(1);
    expect(nextLevel(1, "fail")).toBe(1);
  });
});

const rows: [string, boolean][] = [
  ["", false],
  ["2:pass", false],
  ["2:pass, 3:fail", true],
  ["2:fail, 1:pass", true],
  ["2:ok", false],
  ["2:ok, 2:ok", true],
  ["2:pass, 3:pass, 4:pass", true],
  ["3:pass, 4:pass", true],
  ["2:fail, 1:fail", true],
  ["1:fail, 1:fail", true],
  ["1:fail", false],
  ["2:ok, 2:fail", false],
  ["2:ok, 2:fail, 1:pass", true],
];

describe("shouldStopArea (max 3)", () => {
  it.each(rows)("%s → %s", (hist, stop) => {
    expect(shouldStopArea(h(hist), 3)).toBe(stop);
  });
  it("budget: max 1 stops after one test", () => {
    expect(shouldStopArea(h("2:ok"), 1)).toBe(true);
  });
});

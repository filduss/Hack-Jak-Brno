import { describe, expect, it } from "vitest";
import { estimateArea, type StepResult } from "./estimate";
import type { Level, Outcome } from "../test-types";

const h = (s: string): StepResult[] =>
  s ? s.split(",").map((p) => { const [l, o] = p.trim().split(":"); return { level: Number(l) as Level, outcome: o as Outcome }; }) : [];

const rows: [string, number, number, "normal" | "low"][] = [
  ["2:pass, 3:fail", 2, 4, "normal"],
  ["2:fail, 1:pass", 1, 2, "normal"],
  ["2:ok, 2:ok", 2, 3, "normal"],
  ["2:pass, 3:pass, 4:pass", 4, 8, "normal"],
  ["2:pass, 3:ok, 3:ok", 3, 5, "normal"],
  ["2:fail, 1:fail", 0, 0, "normal"],
  ["2:ok, 2:fail, 1:pass", 2, 3, "low"],
  ["2:ok, 2:fail, 1:fail", 0, 0, "low"],
  ["2:pass", 2, 4, "low"],
  ["", 0, 0, "low"],
];

describe("estimateArea", () => {
  it.each(rows)("%s → level %i scale8 %i %s", (hist, level, scale8, confidence) => {
    const e = estimateArea(1, h(hist));
    expect(e.level).toBe(level);
    expect(e.scale8).toBe(scale8);
    expect(e.confidence).toBe(confidence);
  });
  it("budget cut lowers confidence", () => {
    expect(estimateArea(1, h("2:pass, 3:fail"), true).confidence).toBe("low");
  });
});

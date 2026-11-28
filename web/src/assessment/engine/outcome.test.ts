import { describe, expect, it } from "vitest";
import { isSolved, judge, outcomeOf } from "./outcome";

describe("outcome", () => {
  it("judges an answer as solved, critical, or wrong (no retry)", () => {
    expect(judge({ score: 1, details: {} })).toBe("solved");
    expect(judge({ score: 0.99, details: {} })).toBe("wrong");
    expect(judge({ score: 1, criticalError: true, details: {} })).toBe("critical");
    expect(judge({ score: NaN, details: {} })).toBe("wrong");
    expect(judge({ score: 1.5, details: {} })).toBe("solved");
    expect(isSolved({ score: 1, details: {} })).toBe(true);
    expect(isSolved({ score: 0.99, details: {} })).toBe(false);
  });

  it("passes only a solved test, whatever the time", () => {
    expect(outcomeOf("solved")).toBe("pass");
    expect(outcomeOf("wrong")).toBe("fail");
    expect(outcomeOf("skipped")).toBe("fail");
    expect(outcomeOf("critical")).toBe("fail");
  });
});

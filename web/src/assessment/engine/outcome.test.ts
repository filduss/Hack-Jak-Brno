import { describe, expect, it } from "vitest";
import { PASS_POINTS } from "../config";
import { finalPoints, isSolved, judgeTry, outcomeOf } from "./outcome";

describe("outcome", () => {
  it("judges tries as solved, critical, or retry", () => {
    expect(judgeTry({ score: 1, details: {} })).toBe("solved");
    expect(judgeTry({ score: 0.99, details: {} })).toBe("retry");
    expect(judgeTry({ score: 1, criticalError: true, details: {} })).toBe("critical");
    expect(judgeTry({ score: NaN, details: {} })).toBe("retry");
    expect(judgeTry({ score: 1.5, details: {} })).toBe("solved");
    expect(isSolved({ score: 1, details: {} })).toBe(true);
    expect(isSolved({ score: 0.99, details: {} })).toBe(false);
  });

  it("keeps points only when solved", () => {
    expect(finalPoints("solved", 10_000, false)).toBe(85);
    expect(finalPoints("timeout", 1_000, false)).toBe(0);
    expect(finalPoints("skipped", 1_000, false)).toBe(0);
    expect(finalPoints("critical", 1_000, false)).toBe(0);
  });

  it("maps end reason and points to pass or fail", () => {
    expect(outcomeOf("solved", PASS_POINTS)).toBe("pass");
    expect(outcomeOf("solved", PASS_POINTS - 1)).toBe("fail");
    expect(outcomeOf("timeout", 100)).toBe("fail");
    expect(outcomeOf("skipped", 100)).toBe("fail");
    expect(outcomeOf("critical", 100)).toBe("fail");
  });
});

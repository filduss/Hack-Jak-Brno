import { describe, expect, it } from "vitest";
import { initialState, score, type State } from "./score";

describe("L0-gate score", () => {
  it.each([
    [0, 0],
    [1, 1 / 3],
    [2, 2 / 3],
    [3, 1],
  ] as const)("stepsDone %i → %d", (stepsDone, expected) => {
    expect(score({ ...initialState(), stepsDone } as State).score).toBeCloseTo(expected);
  });
  it("passes modality and wrong attempts through", () => {
    const r = score({ ...initialState(), modality: "touch", wrongNumberAttempts: 2 });
    expect(r.details.modality).toBe("touch");
    expect(r.details.wrongNumberAttempts).toBe(2);
  });
});

import { describe, expect, it } from "vitest";
import { judge } from "../../engine/outcome";
import { initialState, score, visibleFiles } from "./score";
import { VARIANTS } from "./variants";

describe("A1-L2 filter by type", () => {
  it.each(VARIANTS.map((v, i) => [i, v] as const))(
    "variant %i: target solves, the other option does not",
    (_i, v) => {
      const other = v.options.find((k) => k !== v.target)!;
      expect(judge(score({ picked: v.target }, v))).toBe("solved");
      expect(judge(score({ picked: other }, v))).toBe("wrong");
      expect(score(initialState(), v).score).toBe(0);
      for (const d of ["search", "minimize", "maximize", "close"] as const) {
        expect(judge(score({ picked: d }, v))).toBe("wrong"); // search button and window buttons are not the way
        expect(visibleFiles(v, { picked: d })).toHaveLength(v.files.length);
      }
    },
  );

  it.each(VARIANTS.map((v, i) => [i, v] as const))(
    "variant %i data is consistent",
    (_i, v) => {
      expect(v.options).toContain(v.target);
      expect(new Set(v.options).size).toBe(2);
      for (const f of v.files) expect(v.options).toContain(f.kind);
      for (const k of v.options)
        expect(v.files.some((f) => f.kind === k)).toBe(true);
      expect(visibleFiles(v, initialState())).toHaveLength(v.files.length); // everything shown at the start
      expect(
        visibleFiles(v, { picked: v.target }).every((f) => f.kind === v.target),
      ).toBe(true);
    },
  );
});

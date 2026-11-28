import { describe, expect, it } from "vitest";
import { judgeTry } from "../../engine/outcome";
import { initialState, score, visibleFiles } from "./score";
import { VARIANTS } from "./variants";

describe("A1-L2 filter by type", () => {
  it.each(VARIANTS.map((v, i) => [i, v] as const))("variant %i: target solves, the other option does not", (_i, v) => {
    const other = v.options.find((k) => k !== v.target)!;
    expect(judgeTry(score({ picked: v.target }, v))).toBe("solved");
    expect(judgeTry(score({ picked: other }, v))).toBe("retry"); // the runner ends retry "none" tests as "wrong"
    expect(score(initialState(), v).score).toBe(0);
    expect(judgeTry(score({ picked: "search" }, v))).toBe("retry"); // the search field is not the way
    expect(visibleFiles(v, { picked: "search" })).toHaveLength(v.files.length);
  });

  it.each(VARIANTS.map((v, i) => [i, v] as const))("variant %i data is consistent", (_i, v) => {
    expect(v.options).toContain(v.target);
    expect(new Set(v.options).size).toBe(2);
    for (const f of v.files) expect(v.options).toContain(f.kind);
    for (const k of v.options) expect(v.files.some((f) => f.kind === k)).toBe(true);
    expect(visibleFiles(v, initialState())).toHaveLength(v.files.length); // everything shown at the start
    expect(visibleFiles(v, { picked: v.target }).every((f) => f.kind === v.target)).toBe(true);
  });
});

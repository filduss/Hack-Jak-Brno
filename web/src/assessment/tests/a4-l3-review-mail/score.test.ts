import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score, toggle } from "./score";

const problems = (vi: number) => VARIANTS[vi].parts.filter((p) => p.problem).map((p) => p.id);

describe("A4-L3 review-mail score", () => {
  it.each(VARIANTS.map((_, i) => i))("variant %i: exactly the problems → 1", (vi) => {
    expect(score({ marked: problems(vi) }, VARIANTS[vi]).score).toBe(1);
  });
  it("one of two problems → 0.5", () => {
    expect(score({ marked: [problems(0)[0]] }, VARIANTS[0]).score).toBe(0.5);
  });
  it("a fine part marked costs half a hit", () => {
    expect(score({ marked: [...problems(0), "cc1"] }, VARIANTS[0]).score).toBe(0.75);
  });
  it("nothing marked → 0, never critical", () => {
    const r = score(initialState(), VARIANTS[0]);
    expect(r.score).toBe(0);
    expect(r.criticalError).toBeUndefined();
  });
  it("toggle marks and unmarks", () => {
    expect(toggle(toggle(initialState(), "to1"), "to1").marked).toEqual([]);
  });
});

describe("A4-L3 variants", () => {
  it.each(VARIANTS.map((v, i) => [i, v] as const))("variant %i has 2 problems, some fine parts, unique ids", (_i, v) => {
    expect(v.parts.filter((p) => p.problem)).toHaveLength(2);
    expect(v.parts.filter((p) => !p.problem).length).toBeGreaterThanOrEqual(4);
    expect(new Set(v.parts.map((p) => p.id)).size).toBe(v.parts.length);
  });
  it("private / external addresses are on .example", () => {
    for (const v of VARIANTS) for (const p of v.parts.filter((x) => x.external)) expect(p.text).toContain(".example>");
  });
});

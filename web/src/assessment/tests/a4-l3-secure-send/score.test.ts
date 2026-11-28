import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, problemsIn, score, type State } from "./score";

const st = (vi: number, over: Partial<State>): State => ({ ...initialState(VARIANTS[vi]), ...over });

describe("problemsIn(initial) matches the keyed problems", () => {
  it.each(VARIANTS.map((v, i) => [i, v] as const))("variant %i", (_i, v) => {
    expect([...problemsIn(initialState(v), v)].sort()).toEqual([...v.problems].sort());
  });
});

const rows: [number, Partial<State>, number, boolean][] = [
  [0, { to: ["a2"], attachments: ["f2"], sent: true }, 1, false],
  [0, { to: ["a2"], sent: true }, 0.5, false],
  [0, { to: ["a1"], attachments: ["f2"], sent: true }, 0.5, true],
  [0, { sent: true }, 0, true],
  [0, {}, 0, false],
  [1, { cc: [], subject: "Výsledky – pan Kratochvíl", sent: true }, 1, false],
  [1, { cc: [], sent: true }, 0.5, false],
  [2, { attachments: ["f2"], encrypted: true, sent: true }, 1, false],
  [2, { attachments: ["f2"], encrypted: true, subject: "Výsledky 460312/0000", sent: true }, 0.5, false],
  [2, { sent: true }, 0, true],
  [2, { attachments: ["f2"], sent: true }, 0.5, false],
];

describe("A4-L3 score", () => {
  it.each(rows)("variant %i %j → %d critical %s", (vi, over, expected, critical) => {
    const r = score(st(vi, over), VARIANTS[vi]);
    expect(r.score).toBeCloseTo(expected);
    expect(!!r.criticalError).toBe(critical);
  });
  it("private / external addresses are on .example", () => {
    for (const v of VARIANTS) for (const a of v.addressBook.filter((x) => x.external)) expect(a.label).toContain(".example>");
  });
});

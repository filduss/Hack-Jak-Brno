import { describe, expect, it } from "vitest";
import { judgeTry } from "../../engine/outcome";
import { normalize } from "../_shared";
import { VARIANTS } from "./variants";
import { filterDocs, initialState, score } from "./score";

const v0 = VARIANTS[0];
const ids = (q: string, o: object = {}) => filterDocs(v0, { ...initialState(), query: q, ...o }).map((d) => d.id);

describe("A1-L2 score (variant 0)", () => {
  it.each([
    ["d4", 1],
    ["d3", 0.3],
    ["d1", 0.3],
    ["d2", 0.2],
    ["d6", 0],
    [null, 0],
  ] as const)("opened %s → %d", (opened, expected) => {
    expect(score({ ...initialState(), opened }, v0).score).toBe(expected);
  });
  it("judges draft as retry and correct as solved", () => {
    expect(judgeTry(score({ ...initialState(), opened: "d3" }, v0))).toBe("retry");
    expect(judgeTry(score({ ...initialState(), opened: "d4" }, v0))).toBe("solved");
  });
});

describe("filterDocs (variant 0)", () => {
  it("hyg → all 8", () => expect(ids("hyg")).toHaveLength(8));
  it("HYG → all 8 (case-insensitive)", () => expect(ids("HYG")).toHaveLength(8));
  it("hygiena → d1, d2, d3, d4, d6, d7", () => expect(ids("hygiena").sort()).toEqual(["d1", "d2", "d3", "d4", "d6", "d7"]));
  it("hyg + valid + standard → d4, d6", () => expect(ids("hyg", { stateFilter: "valid", typeFilter: "standard" }).sort()).toEqual(["d4", "d6"]));
  it("hy → nothing (fewer than 3 characters)", () => expect(ids("hy")).toEqual([]));
  it("newest sorts by date key", () => expect(ids("hyg", { sort: "newest" })[0]).toBe("d3"));
});

describe("variant data", () => {
  it.each(VARIANTS.map((v, i) => [i, v] as const))("variant %i is consistent", (_i, v) => {
    expect(v.docs).toHaveLength(8);
    const kw3 = normalize(v.keyword).slice(0, 3);
    for (const d of v.docs) expect(normalize(d.title)).toContain(kw3);
    for (const d of v.docs.filter((x) => ["correct", "draft", "archived"].includes(x.role))) expect(normalize(d.title)).toContain(normalize(v.keyword));
    const correct = v.docs.filter((d) => d.role === "correct");
    expect(correct).toHaveLength(1);
    expect(correct[0].relevance).toBe(4); // never in the top 2
    expect(correct[0].state).toBe("valid");
    expect(correct[0].type).toBe("standard");
  });
});

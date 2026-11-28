import { describe, expect, it } from "vitest";
import { CATALOGUE } from "./catalogue";
import { ALL_TESTS } from "./registry";

describe("test catalogue", () => {
  it("matches the registry (id, area, level, primary competence)", () => {
    const fromRegistry = ALL_TESTS.filter((t) => t.area !== 0).map((t) => ({
      id: t.id,
      area: t.area,
      level: t.level,
      competence: t.competences[0].id,
    }));
    const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
    expect([...CATALOGUE].sort(byId)).toEqual(fromRegistry.sort(byId));
  });

  it("has exactly one test per area and level", () => {
    for (const area of [1, 2, 3, 4, 5])
      for (const level of [1, 2, 3, 4]) expect(CATALOGUE.filter((t) => t.area === area && t.level === level)).toHaveLength(1);
  });
});

import { describe, expect, it } from "vitest";
import { catalogueEntry } from "../../tests/catalogue";
import { STAGE2_TESTS } from "./list";

describe("Stage 2 test list", () => {
  it("names only catalogue tests, so the server stores every answer", () => {
    for (const id of STAGE2_TESTS) expect(catalogueEntry(id), id).toBeDefined();
  });
  it("covers every area twice, so every area gets a measured level", () => {
    for (const area of [1, 2, 3, 4, 5]) expect(STAGE2_TESTS.filter((id) => catalogueEntry(id)?.area === area)).toHaveLength(2);
  });
  it("goes from easy to harder", () => {
    const levels = STAGE2_TESTS.map((id) => catalogueEntry(id)!.level);
    expect([...levels].sort()).toEqual(levels);
  });
});

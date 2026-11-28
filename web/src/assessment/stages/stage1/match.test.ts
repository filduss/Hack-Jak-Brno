import { describe, expect, it } from "vitest";
import { matchesQuery } from "./match";

describe("matchesQuery", () => {
  it("ignores case, diacritics and extra spaces", () => {
    for (const t of ["Kalkulačka", "kalkulacka", "  KALKULAČKA ", "Kalkulacka"]) expect(matchesQuery(t, "Kalkulačka"), t).toBe(true);
  });
  it("rejects other text", () => {
    for (const t of ["", "Kalkul", "Kalkulačky", "Poznámky"]) expect(matchesQuery(t, "Kalkulačka"), t).toBe(false);
  });
});

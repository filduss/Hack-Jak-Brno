import { describe, expect, it } from "vitest";
import { ROLE_NAMES } from "@/assessment/shell/areas";
import { isRole, ROLES } from "./roles";

describe("roles", () => {
  it("has exactly three groups, each with a Czech label", () => {
    expect(ROLES).toEqual(["medical", "nonmedical", "administrative"]);
    expect(ROLES.map((r) => ROLE_NAMES[r])).toEqual(["Lékařské pozice", "Nelékařské pozice", "Administrativní pozice"]);
  });

  it("accepts only the three stored values", () => {
    for (const r of ROLES) expect(isRole(r)).toBe(true);
    for (const bad of ["other", "nurse", "", "Medical", null, undefined, 1]) expect(isRole(bad)).toBe(false);
  });
});

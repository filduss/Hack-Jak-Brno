import { describe, expect, it } from "vitest";
import { AREA_LEVEL_LABEL_CS } from "@/assessment/areas";
import { MIN_GROUP_SIZE } from "../config";
import { criterionCs, gapCs, stageRuleCs } from "./describe";
import { STAGES } from "./stages";

describe("describe", () => {
  it("writes one criterion with the level label from the config", () => {
    expect(criterionCs({ minLevel: "basic", minSharePct: 75 })).toBe(
      `aspoň 75 % lidí na úrovni „${AREA_LEVEL_LABEL_CS.basic}“ nebo vyšší`,
    );
  });
  it("joins the two criteria of stage 7 with „ a “", () => {
    const rule = stageRuleCs(STAGES[7]);
    expect(rule.startsWith("ve všech pěti oblastech: ")).toBe(true);
    expect(rule).toContain(` a aspoň 20 % lidí na úrovni „${AREA_LEVEL_LABEL_CS.advanced}“`);
  });
  it("describes stage 0 by the minimum group size", () => {
    expect(stageRuleCs(STAGES[0])).toContain(String(MIN_GROUP_SIZE));
  });
  it("words a gap with and without enough answers", () => {
    expect(gapCs({ area: 4, minLevel: "basic", currentPct: 58, targetPct: 75 })).toBe(
      `Bezpečnost: úroveň „${AREA_LEVEL_LABEL_CS.basic}“ nebo vyšší zvládá 58 % lidí, cíl je 75 %`,
    );
    expect(gapCs({ area: 4, minLevel: "basic", currentPct: null, targetPct: 75 })).toContain("zatím málo odpovědí");
  });
});

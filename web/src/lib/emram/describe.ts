// Czech sentences built from the stage config, so the explanation can never drift from the rule.
import { areaName, AREA_LEVEL_LABEL_CS } from "@/assessment/areas";
import { MIN_GROUP_SIZE } from "../config";
import type { StageGap } from "./evaluate";
import type { Criterion, Stage } from "./stages";

export function criterionCs(c: Criterion): string {
  return `aspoň ${c.minSharePct} % lidí na úrovni „${AREA_LEVEL_LABEL_CS[c.minLevel]}“ nebo vyšší`;
}

export function stageRuleCs(stage: Stage): string {
  if (stage.criteria.length === 0) return `aspoň ${MIN_GROUP_SIZE} odpovědí na pracovišti`;
  return `ve všech pěti oblastech: ${stage.criteria.map(criterionCs).join(" a ")}`;
}

export function gapCs(gap: StageGap): string {
  const area = areaName(gap.area);
  if (gap.currentPct === null) return `${area}: zatím málo odpovědí k vyhodnocení`;
  return `${area}: úroveň „${AREA_LEVEL_LABEL_CS[gap.minLevel]}“ nebo vyšší zvládá ${gap.currentPct} % lidí, cíl je ${gap.targetPct} %`;
}

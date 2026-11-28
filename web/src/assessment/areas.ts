// The five DigComp 3.0 competence areas and the plain-Czech labels employees see.
// Full framework: docs/reference/digcomp-3.0.md
import type { AreaId, AreaLevel } from "./types";

export const AREAS: { id: AreaId; nameCs: string }[] = [
  { id: 1, nameCs: "Práce s informacemi" },
  { id: 2, nameCs: "Komunikace a spolupráce" },
  { id: 3, nameCs: "Tvorba dokumentů" },
  { id: 4, nameCs: "Bezpečnost" },
  { id: 5, nameCs: "Řešení problémů" },
];

export function areaName(id: number): string {
  return AREAS.find((a) => a.id === id)?.nameCs ?? `Oblast ${id}`;
}

/** Ordered from lowest to highest; the index drives the 4-step meter on the result screen (below_basic = empty). */
export const AREA_LEVELS: AreaLevel[] = ["below_basic", "basic", "intermediate", "advanced", "highly_advanced"];

export const AREA_LEVEL_LABEL_CS: Record<AreaLevel, string> = {
  below_basic: "Začínáte",
  basic: "Základní",
  intermediate: "Středně pokročilá",
  advanced: "Pokročilá",
  highly_advanced: "Vysoce pokročilá",
};

export function levelRank(level: AreaLevel): number {
  return AREA_LEVELS.indexOf(level);
}

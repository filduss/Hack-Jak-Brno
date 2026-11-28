// EMRAM-inspired readiness stages. Data only: change thresholds here, nowhere else.
// Rule (see plans/admin-emram.md §3): a stage is achieved when every criterion holds in
// EVERY DigComp area and the previous stage is achieved. Not an official HIMSS EMRAM score.
import type { AreaLevel } from "@/assessment/types";

export type StageId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type CriterionLevel = Exclude<AreaLevel, "below_basic">;
export type Criterion = { minLevel: CriterionLevel; minSharePct: number };
export type Stage = { id: StageId; nameCs: string; criteria: Criterion[] };

/** Ordered by id, 0..7. `evaluate.ts` relies on this order. */
export const STAGES: Stage[] = [
  { id: 0, nameCs: "Na startu", criteria: [] },
  { id: 1, nameCs: "První jistota", criteria: [{ minLevel: "basic", minSharePct: 50 }] },
  { id: 2, nameCs: "Většina zvládá základy", criteria: [{ minLevel: "basic", minSharePct: 75 }] },
  { id: 3, nameCs: "Základy má každý", criteria: [{ minLevel: "basic", minSharePct: 90 }] },
  { id: 4, nameCs: "První pokročilejší", criteria: [{ minLevel: "intermediate", minSharePct: 25 }] },
  { id: 5, nameCs: "Polovina je jistá", criteria: [{ minLevel: "intermediate", minSharePct: 50 }] },
  { id: 6, nameCs: "Tři čtvrtiny jsou jisté", criteria: [{ minLevel: "intermediate", minSharePct: 75 }] },
  {
    id: 7,
    nameCs: "Opora pro ostatní",
    criteria: [
      { minLevel: "intermediate", minSharePct: 90 },
      { minLevel: "advanced", minSharePct: 20 },
    ],
  },
];

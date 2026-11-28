// EMRAM-inspired readiness stages: pure functions, no I/O. Rule and reasons: plans/admin-emram.md §3.
// Input is aggregate-only by design: no output type holds a head count or anything per person.
import { AREAS, levelRank } from "@/assessment/areas";
import type { AreaId } from "@/assessment/types";
import type { LatestResult } from "../aggregate";
import { MIN_GROUP_SIZE } from "../config";
import { STAGES, type CriterionLevel, type Stage, type StageId } from "./stages";

const LEVELS: CriterionLevel[] = ["basic", "intermediate", "advanced"];

/** Per area: % of measured people at each level or higher. Area missing = not enough people measured. */
export type ReachedPct = Partial<Record<AreaId, Record<CriterionLevel, number>>>;

export function reachedPct(group: LatestResult[], minGroupSize = MIN_GROUP_SIZE): ReachedPct {
  const out: ReachedPct = {};
  for (const { id } of AREAS) {
    const measured = group.filter((r) => r.scores[id] !== undefined);
    if (measured.length < minGroupSize) continue;
    const pct = {} as Record<CriterionLevel, number>;
    for (const level of LEVELS) {
      const n = measured.filter((r) => levelRank(r.scores[id]!) >= levelRank(level)).length;
      pct[level] = Math.round((n / measured.length) * 100);
    }
    out[id] = pct;
  }
  return out;
}

/** One unmet criterion in one area. `currentPct` null = not enough people measured. No counts of people anywhere. */
export type StageGap = { area: AreaId; minLevel: CriterionLevel; currentPct: number | null; targetPct: number };

function unmetCriteria(reached: ReachedPct, stage: Stage): StageGap[] {
  const gaps: StageGap[] = [];
  for (const { id: area } of AREAS) {
    for (const c of stage.criteria) {
      const current = reached[area]?.[c.minLevel] ?? null;
      if (current === null || current < c.minSharePct) {
        gaps.push({ area, minLevel: c.minLevel, currentPct: current, targetPct: c.minSharePct });
      }
    }
  }
  return gaps;
}

const shortfall = (g: StageGap) => g.targetPct - (g.currentPct ?? 0);

export type Evaluation = { stage: StageId; nextStage: StageId | null; gaps: StageGap[] };

/** Cumulative: walk 1, 2, 3 … and stop at the first stage whose criteria are not all met. */
export function evaluateStage(reached: ReachedPct, stages: Stage[] = STAGES): Evaluation {
  let achieved = 0; // index into `stages`
  for (let i = 1; i < stages.length; i++) {
    if (unmetCriteria(reached, stages[i]).length > 0) break;
    achieved = i;
  }
  const next = stages[achieved + 1];
  const gaps = next ? unmetCriteria(reached, next).sort((a, b) => shortfall(b) - shortfall(a) || a.area - b.area) : [];
  return { stage: stages[achieved].id, nextStage: next?.id ?? null, gaps };
}

/** Lowest share across the five areas: how strong the weakest area is. null if any area is unmeasured. */
export type WeakestPct = { basic: number | null; intermediate: number | null };

export function weakestPct(reached: ReachedPct): WeakestPct {
  const pick = (level: CriterionLevel) => {
    const values = AREAS.map(({ id }) => reached[id]?.[level]);
    return values.some((v) => v === undefined) ? null : Math.min(...(values as number[]));
  };
  return { basic: pick("basic"), intermediate: pick("intermediate") };
}

export type WorkplaceReadiness =
  | { id: string; name: string; status: "no_data" }
  | { id: string; name: string; status: "suppressed" }
  | ({ id: string; name: string; status: "ok"; weakest: WeakestPct } & Evaluation);

export type HospitalReadiness = {
  /** null when no workplace is visible. */
  evaluation: (Evaluation & { weakest: WeakestPct }) | null;
  /** Index = stage id (0..7): number of visible workplaces on that stage. */
  distribution: number[];
  /** Workplaces hidden because they have fewer than MIN_GROUP_SIZE respondents. */
  hiddenWorkplaces: number;
  /** Pooled area percentages from visible workplaces only (undefined when none are visible). */
  reached?: ReachedPct;
};

export function summarizeReadiness(
  workplaces: { id: string; name: string }[],
  results: LatestResult[],
  minGroupSize = MIN_GROUP_SIZE,
  stages: Stage[] = STAGES,
): { workplaces: WorkplaceReadiness[]; hospital: HospitalReadiness } {
  const visibleIds = new Set<string>();
  const rows: WorkplaceReadiness[] = workplaces.map((w) => {
    const group = results.filter((r) => r.workplaceIds.includes(w.id));
    if (group.length === 0) return { id: w.id, name: w.name, status: "no_data" };
    if (group.length < minGroupSize) return { id: w.id, name: w.name, status: "suppressed" };
    visibleIds.add(w.id);
    const reached = reachedPct(group, minGroupSize);
    return { id: w.id, name: w.name, status: "ok", weakest: weakestPct(reached), ...evaluateStage(reached, stages) };
  });

  const distribution = stages.map(() => 0);
  for (const r of rows) if (r.status === "ok") distribution[r.stage]++;

  // Pool ONLY visible workplaces (plan §4): pooling hidden groups would allow differencing.
  // Each person once, even with several visible workplaces.
  const pooled = results.filter((r) => r.workplaceIds.some((id) => visibleIds.has(id)));
  const reached = reachedPct(pooled, minGroupSize);
  const hospital: HospitalReadiness = {
    evaluation: visibleIds.size === 0 ? null : { weakest: weakestPct(reached), ...evaluateStage(reached, stages) },
    distribution,
    hiddenWorkplaces: rows.filter((r) => r.status === "suppressed").length,
    reached: visibleIds.size === 0 ? undefined : reached,
  };
  return { workplaces: rows, hospital };
}

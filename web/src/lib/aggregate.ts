// Admin aggregation (assessment-designer P9). Pure: rows in, privacy-safe summary out.
// Never returns anything per person. Groups smaller than MIN_GROUP_SIZE are suppressed.
import { AREA_LEVELS, AREAS } from "@/assessment/areas";
import type { AreaScores } from "@/assessment/scoring";
import type { AreaId, AreaLevel } from "@/assessment/types";
import { MIN_GROUP_SIZE } from "./config";

/** One person's latest finished attempt: the only per-person input, never output. A person who
 *  ticked several workplaces counts in each of them (and once in round-wide figures). */
export type LatestResult = { workplaceIds: string[]; scores: AreaScores };

/** Per area: share (0–100) at Basic or below, i.e. who would benefit from support. */
export type NeedSupport = Partial<Record<AreaId, number>>;

/** Per area: percentage distribution across all five DigComp 3.0 proficiency levels (sums to 100). */
export type AreaLevelDistribution = Partial<Record<AreaId, Record<AreaLevel, number>>>;

export type WorkplaceSummary = {
  id: string;
  name: string;
  /** Respondents; null when suppressed (we do not reveal the exact small count). */
  respondents: number | null;
  suppressed: boolean;
  needSupportPct: NeedSupport;
};

/** A whole round. `suppressed` when fewer than MIN_GROUP_SIZE people finished. */
export type RoundSummary = { respondents: number; suppressed: boolean; needSupportPct: NeedSupport };

/** Each person counts once, with their latest finished attempt. Input must be newest first. */
export function latestPerParticipant<T extends { participantId: string }>(attemptsNewestFirst: T[]): T[] {
  const seen = new Set<string>();
  return attemptsNewestFirst.filter((a) => !seen.has(a.participantId) && !!seen.add(a.participantId));
}

function needSupport(group: LatestResult[], minGroupSize: number): NeedSupport {
  const pct: NeedSupport = {};
  for (const { id } of AREAS) {
    const measured = group.filter((r) => r.scores[id] !== undefined);
    if (measured.length < minGroupSize) continue;
    const needing = measured.filter((r) => r.scores[id] === "basic" || r.scores[id] === "below_basic").length;
    pct[id] = Math.round((needing / measured.length) * 100);
  }
  return pct;
}

export function summarizeRound(results: LatestResult[], minGroupSize = MIN_GROUP_SIZE): RoundSummary {
  const n = results.length;
  if (n < minGroupSize) return { respondents: n, suppressed: true, needSupportPct: {} };
  return { respondents: n, suppressed: false, needSupportPct: needSupport(results, minGroupSize) };
}

export function summarizeWorkplaces(
  workplaces: { id: string; name: string }[],
  results: LatestResult[],
  minGroupSize = MIN_GROUP_SIZE,
): WorkplaceSummary[] {
  return workplaces.map((w) => {
    const group = results.filter((r) => r.workplaceIds.includes(w.id));
    const n = group.length;
    if (n < minGroupSize) {
      return { id: w.id, name: w.name, respondents: n === 0 ? 0 : null, suppressed: n > 0, needSupportPct: {} };
    }
    return { id: w.id, name: w.name, respondents: n, suppressed: false, needSupportPct: needSupport(group, minGroupSize) };
  });
}

/**
 * Per area: percentage distribution across all five DigComp 3.0 levels (sums to 100 via largest
 * remainder). Areas measured for fewer than `minGroupSize` people are omitted.
 */
export function summarizeAreaLevels(results: LatestResult[], minGroupSize = MIN_GROUP_SIZE): AreaLevelDistribution {
  if (results.length < minGroupSize) return {};
  const out: AreaLevelDistribution = {};
  for (const { id } of AREAS) {
    const measured = results.filter((r) => r.scores[id] !== undefined);
    if (measured.length < minGroupSize) continue;

    const counts = Object.fromEntries(AREA_LEVELS.map((l) => [l, 0])) as Record<AreaLevel, number>;
    for (const r of measured) counts[r.scores[id]!] += 1;

    const parts = AREA_LEVELS.map((level, order) => {
      const raw = (counts[level] / measured.length) * 100;
      const floor = Math.floor(raw);
      return { level, order, floor, rem: raw - floor };
    });

    const remaining = 100 - parts.reduce((sum, p) => sum + p.floor, 0);
    const sorted = [...parts].sort((a, b) => b.rem - a.rem || a.order - b.order);
    const pct = {} as Record<AreaLevel, number>;
    for (const p of parts) pct[p.level] = p.floor;
    for (let i = 0; i < remaining; i++) pct[sorted[i].level] += 1;

    out[id] = pct;
  }
  return out;
}

/** Converts "need support" (Basic or below) percentages to "ready" (Intermediate or higher) percentages. */
export function readyFromNeedSupport(need: NeedSupport): Partial<Record<AreaId, number>> {
  const ready: Partial<Record<AreaId, number>> = {};
  for (const { id } of AREAS) {
    const pct = need[id];
    if (pct !== undefined) ready[id] = Math.max(0, Math.min(100, 100 - pct));
  }
  return ready;
}

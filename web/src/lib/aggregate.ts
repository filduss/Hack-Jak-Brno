// Admin aggregation (assessment-designer P9). Pure: rows in, privacy-safe summary out.
// Never returns anything per person. Groups smaller than MIN_GROUP_SIZE are suppressed.
import { AREAS } from "@/assessment/areas";
import type { AreaScores } from "@/assessment/scoring";
import type { AreaId } from "@/assessment/types";
import { MIN_GROUP_SIZE } from "./config";

/** One person's latest finished attempt: the only per-person input, never output. A person who
 *  ticked several workplaces counts in each of them (and once in round-wide figures). */
export type LatestResult = { workplaceIds: string[]; scores: AreaScores };

/** Per area: share (0–100) at Basic or below, i.e. who would benefit from support. */
export type NeedSupport = Partial<Record<AreaId, number>>;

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

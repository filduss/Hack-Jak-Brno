// Admin aggregation (assessment-designer P9). Pure: rows in, privacy-safe summary out.
// Never returns anything per person. Groups smaller than MIN_GROUP_SIZE are suppressed.
import { AREAS } from "@/assessment/areas";
import type { AreaScores } from "@/assessment/scoring";
import type { AreaId } from "@/assessment/types";
import { MIN_GROUP_SIZE } from "./config";

/** One person's latest finished attempt: the only per-person input, never output. */
export type LatestResult = { workplaceId: string; scores: AreaScores };

export type WorkplaceSummary = {
  id: string;
  name: string;
  /** Respondents; null when suppressed (we do not reveal the exact small count). */
  respondents: number | null;
  suppressed: boolean;
  /** Per area: share (0–100) at Basic or below, i.e. who would benefit from support. */
  needSupportPct: Partial<Record<AreaId, number>>;
};

export function summarizeWorkplaces(
  workplaces: { id: string; name: string }[],
  results: LatestResult[],
  minGroupSize = MIN_GROUP_SIZE,
): WorkplaceSummary[] {
  return workplaces.map((w) => {
    const group = results.filter((r) => r.workplaceId === w.id);
    const n = group.length;
    if (n < minGroupSize) {
      return { id: w.id, name: w.name, respondents: n === 0 ? 0 : null, suppressed: n > 0, needSupportPct: {} };
    }
    const needSupportPct: WorkplaceSummary["needSupportPct"] = {};
    for (const { id } of AREAS) {
      const measured = group.filter((r) => r.scores[id] !== undefined);
      if (measured.length < minGroupSize) continue;
      const needing = measured.filter((r) => r.scores[id] === "basic" || r.scores[id] === "below_basic").length;
      needSupportPct[id] = Math.round((needing / measured.length) * 100);
    }
    return { id: w.id, name: w.name, respondents: n, suppressed: false, needSupportPct };
  });
}

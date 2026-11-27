// Scoring: a pure function from answers to area levels (assessment-designer P6).
//
// Rule: an area's level is the highest task level answered correctly in that area;
// no correct answer means "below_basic". With the adaptive plan (Intermediate first,
// then Advanced on pass or Basic on fail) this reproduces the P6 table exactly, and it
// also works for the linear placeholder plan we have today.
import { AREAS, levelRank } from "./areas";
import type { AreaId, AreaLevel, ScoredAnswer } from "./types";

export type AreaScores = Partial<Record<AreaId, AreaLevel>>;

export function scoreAreas(answers: ScoredAnswer[]): AreaScores {
  const scores: AreaScores = {};
  for (const { id } of AREAS) {
    const inArea = answers.filter((a) => a.area === id);
    if (inArea.length === 0) continue; // area not measured in this attempt
    let best: AreaLevel = "below_basic";
    for (const a of inArea) {
      if (a.outcome !== "correct") continue;
      const level = a.level as AreaLevel;
      if (levelRank(level) > levelRank(best)) best = level;
    }
    scores[id] = best;
  }
  return scores;
}

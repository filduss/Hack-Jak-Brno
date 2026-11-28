// Scoring: a pure, explainable function from stored answers to area levels (AI Act: no model).
//
// Rule: the answers of one area are replayed in the order they were shown and passed to the task
// engine's `estimateArea` (engine/estimate.ts, plans/tests/shared/engine.md): the area level is
// the highest level solved (pass or ok) below the lowest level that was only failed; nothing
// solved means "below_basic". The runner shows the same estimate, so server and screen agree.
//
// Older rows (placeholder platform, seeds before the task engine) used correct /
// partially_correct / wrong / timeout / skipped; they map to pass / ok / fail.
import { estimateArea, type StepResult } from "./engine/estimate";
import type { Level, Outcome } from "./test-types";
import { AREAS } from "./areas";
import type { AreaId, AreaLevel, ScoredAnswer, TaskLevel } from "./types";

export type AreaScores = Partial<Record<AreaId, AreaLevel>>;
export type AreaDetail = { level: AreaLevel; confidence: "normal" | "low" };
export type AreaDetails = Partial<Record<AreaId, AreaDetail>>;

const LEVEL_NUMBER: Record<TaskLevel, Level> = { basic: 1, intermediate: 2, advanced: 3, highly_advanced: 4 };
const AREA_LEVEL: Record<0 | Level, AreaLevel> = {
  0: "below_basic",
  1: "basic",
  2: "intermediate",
  3: "advanced",
  4: "highly_advanced",
};

function toOutcome(stored: string): Outcome {
  if (stored === "pass" || stored === "correct") return "pass";
  if (stored === "ok" || stored === "partially_correct") return "ok";
  return "fail"; // fail, wrong, timeout, skipped, anything unknown
}

function toStep(a: ScoredAnswer): StepResult | null {
  const level = LEVEL_NUMBER[a.level as TaskLevel];
  return level ? { level, outcome: toOutcome(a.outcome) } : null;
}

/** Level and confidence per measured area. Areas without answers are left out. */
export function scoreAreasDetailed(answers: ScoredAnswer[]): AreaDetails {
  const ordered = answers.map((a, i) => ({ a, i })).sort((x, y) => (x.a.seq ?? x.i) - (y.a.seq ?? y.i));
  const details: AreaDetails = {};
  for (const { id } of AREAS) {
    const steps = ordered
      .filter(({ a }) => a.area === id)
      .map(({ a }) => toStep(a))
      .filter((s): s is StepResult => s !== null);
    if (steps.length === 0) continue; // area not measured in this attempt
    const e = estimateArea(id, steps);
    details[id] = { level: AREA_LEVEL[e.level], confidence: e.confidence };
  }
  return details;
}

export function scoreAreas(answers: ScoredAnswer[]): AreaScores {
  const details = scoreAreasDetailed(answers);
  const scores: AreaScores = {};
  for (const [id, d] of Object.entries(details)) scores[Number(id) as AreaId] = d.level;
  return scores;
}

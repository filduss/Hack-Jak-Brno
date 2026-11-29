// Admin view of the questionnaire after the test. Pure: rows in, aggregate out.
// The rows carry no person, attempt, workplace or time, and whole parts are hidden below
// MIN_GROUP_SIZE (the exact small count is not shown either).
import { FOLLOWUP_BANDS, type FollowupBand } from "@/assessment/followup";
import { CHANGE_FEELINGS, type ChangeFeeling } from "./followup-input";
import { MIN_GROUP_SIZE } from "./config";

export type FeedbackRow = { band: string; changeFeeling: string | null; rating: number | null; comment: string | null };

export type FeedbackSummary =
  | { suppressed: true }
  | {
      suppressed: false;
      responses: number;
      /** How many got each question set (Feedback.band). Counted over all responses, like the stars. */
      bands: Record<FollowupBand, number>;
      /** null when fewer than MIN_GROUP_SIZE gave stars. */
      ratings: { count: number; average: number; perStar: Record<1 | 2 | 3 | 4 | 5, number> } | null;
      /** Answers of the "support" band about the change; null when fewer than MIN_GROUP_SIZE answered. */
      feelings: { count: number; per: Record<ChangeFeeling, number> } | null;
      comments: string[];
    };

export function summarizeFeedback(rows: FeedbackRow[], minGroupSize = MIN_GROUP_SIZE): FeedbackSummary {
  if (rows.length < minGroupSize) return { suppressed: true };

  const rated = rows.map((r) => r.rating).filter((n): n is number => n !== null && n >= 1 && n <= 5);
  const perStar = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const n of rated) perStar[n as 1 | 2 | 3 | 4 | 5]++;

  const answered = rows
    .filter((r) => r.band === "support")
    .map((r) => CHANGE_FEELINGS.find((f) => f === r.changeFeeling))
    .filter((f): f is ChangeFeeling => f !== undefined);
  const per = Object.fromEntries(CHANGE_FEELINGS.map((f) => [f, 0])) as Record<ChangeFeeling, number>;
  for (const f of answered) per[f]++;

  const bands = Object.fromEntries(FOLLOWUP_BANDS.map((b) => [b, 0])) as Record<FollowupBand, number>;
  for (const r of rows) {
    const b = FOLLOWUP_BANDS.find((x) => x === r.band);
    if (b) bands[b]++;
  }

  return {
    suppressed: false,
    responses: rows.length,
    bands,
    ratings:
      rated.length >= minGroupSize
        ? { count: rated.length, average: Math.round((rated.reduce((a, b) => a + b, 0) / rated.length) * 10) / 10, perStar }
        : null,
    feelings: answered.length >= minGroupSize ? { count: answered.length, per } : null,
    comments: rows.map((r) => r.comment).filter((c): c is string => !!c),
  };
}

// One test's end (team decision 2026-11-28, docs/notes/2026-11-28-*-honza-one-try-no-points.md):
// no points, no time limit, one try. Solved = pass; every other end (a wrong answer or a wrong
// button, a critical step, a skip) = fail.
import { SOLVED_SCORE } from "../config";
import type { Outcome, TestReport } from "../test-types";
import { clamp01 } from "./random";

/** "wrong": a wrong answer at submit, or a button from the test's wrongActions (fail()). */
export type EndReason = "solved" | "wrong" | "critical" | "skipped";

/** Fully correct and nothing irreversible went wrong. */
export function isSolved(r: TestReport): boolean {
  const s = clamp01(Number.isFinite(r.score) ? r.score : 0);
  return !r.criticalError && s >= SOLVED_SCORE - 1e-9;
}

/** What a submitted answer means. There is no retry: anything but solved ends the test as failed. */
export function judge(r: TestReport): "solved" | "critical" | "wrong" {
  if (r.criticalError) return "critical";
  return isSolved(r) ? "solved" : "wrong";
}

export function outcomeOf(reason: EndReason): Outcome {
  return reason === "solved" ? "pass" : "fail";
}

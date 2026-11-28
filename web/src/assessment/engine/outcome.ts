// One test's end: solved? → end reason → points → outcome (plans/round-tests/01-engine.md §1.4).
import { HELP_SCORE_FACTOR, OK_SCORE, PASS_POINTS, PASS_SCORE, SOLVED_SCORE } from "../config";
import type { Outcome, TestReport } from "../test-types";
import { pointsAt } from "./points";
import { clamp01 } from "./random";

export type EndReason = "solved" | "timeout" | "skipped" | "critical";

/** Fully correct and nothing irreversible went wrong. */
export function isSolved(r: TestReport): boolean {
  const s = clamp01(Number.isFinite(r.score) ? r.score : 0);
  return !r.criticalError && s >= SOLVED_SCORE - 1e-9;
}

/** What a try means: end the test (solved / critical) or let the person try again. */
export function judgeTry(r: TestReport): "solved" | "critical" | "retry" {
  if (r.criticalError) return "critical";
  return isSolved(r) ? "solved" : "retry";
}

/** Hidden points at the end. Only a solved test keeps points; every other end is 0. */
export function finalPoints(reason: EndReason, activeMs: number, helpUsed: boolean): number {
  return reason === "solved" ? pointsAt(activeMs, helpUsed) : 0;
}

export function outcomeOf(reason: EndReason, points: number): Outcome {
  return reason === "solved" && points >= PASS_POINTS ? "pass" : "fail";
}

/** @deprecated removed in phase 2 */
export function effectiveScore(raw: number, helpUsed: boolean): number {
  const s = clamp01(Number.isFinite(raw) ? raw : 0);
  return helpUsed ? s * HELP_SCORE_FACTOR : s;
}

/** @deprecated removed in phase 2 */
export function classifyOutcome(i: {
  score: number;
  criticalError: boolean;
  durationMs: number;
  skipped: boolean;
  passTimeMs: number;
  helpUsed: boolean;
}): Outcome {
  if (i.skipped || i.criticalError) return "fail";
  if (i.score < OK_SCORE) return "fail";
  if (i.score >= PASS_SCORE && !i.helpUsed && i.durationMs <= i.passTimeMs) return "pass";
  return "ok";
}

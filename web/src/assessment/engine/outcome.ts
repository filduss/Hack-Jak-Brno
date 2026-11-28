// One test's end: solved? → end reason → points → outcome (plans/round-tests/01-engine.md §1.4).
import { PASS_POINTS, SOLVED_SCORE } from "../config";
import type { Outcome, TestReport } from "../test-types";
import { pointsAt } from "./points";
import { clamp01 } from "./random";

/** "wrong": a one-try test (retry "none") got a wrong answer and ended quietly. */
export type EndReason = "solved" | "timeout" | "skipped" | "critical" | "wrong";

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

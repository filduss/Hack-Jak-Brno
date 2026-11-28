import { HELP_SCORE_FACTOR, OK_SCORE, PASS_SCORE } from "../config";
import { clamp01 } from "./random";
import type { Outcome } from "../test-types";

export function effectiveScore(raw: number, helpUsed: boolean): number {
  const s = clamp01(Number.isFinite(raw) ? raw : 0);
  return helpUsed ? s * HELP_SCORE_FACTOR : s;
}

export function classifyOutcome(i: {
  score: number; // effective score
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

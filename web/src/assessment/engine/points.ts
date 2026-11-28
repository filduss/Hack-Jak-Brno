// Hidden points of one test (decision D4–D7 in plans/round-tests/README.md).
// points = START − POINTS_PER_SECOND·(full seconds after the grace period) − HELP_COST if help was opened,
// never below 0. The test ends at TIME_LIMIT_MS of active time; help never ends it.
import { GRACE_MS, HELP_COST, PASS_POINTS, POINTS_PER_SECOND, START_POINTS, TIME_LIMIT_MS } from "../config";

/** Points lost to time after `activeMs` of active time. */
export function timeDecay(activeMs: number): number {
  const over = Math.max(0, activeMs - GRACE_MS);
  return POINTS_PER_SECOND * Math.floor(over / 1000);
}

/** Points left after `activeMs`, with or without help. 0..START_POINTS. */
export function pointsAt(activeMs: number, helpUsed: boolean): number {
  return Math.max(0, START_POINTS - timeDecay(activeMs) - (helpUsed ? HELP_COST : 0));
}

export function isTimedOut(activeMs: number): boolean {
  return activeMs >= TIME_LIMIT_MS;
}

/** First active ms at which a solved test is no longer passed (exclusive deadline). Used for the
 *  plain-words rule on the results page ("do 26 s", "s nápovědou do 16 s"). */
export function passDeadlineMs(helpUsed: boolean): number {
  const budget = START_POINTS - PASS_POINTS - (helpUsed ? HELP_COST : 0); // points that may be lost to time
  if (budget < 0) return 0; // cannot pass at all
  return GRACE_MS + (Math.floor(budget / POINTS_PER_SECOND) + 1) * 1000;
}


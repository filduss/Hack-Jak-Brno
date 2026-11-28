// Round scheduler (decision D2). Round r plays level r for every still-active area, in area order.
// An area stays active only while it passes; after level 4 it is done. Pure and immutable.
import type { AreaId, Level, Outcome } from "../test-types";

const ALL_AREAS: AreaId[] = [1, 2, 3, 4, 5];

export interface RoundsState {
  round: Level; // = the level played in this round
  pending: AreaId[]; // areas still to play in this round, in order
  passed: AreaId[]; // areas that passed in this round (go on to the next one)
  finished: boolean;
}

export const startRounds = (): RoundsState => ({ round: 1, pending: [...ALL_AREAS], passed: [], finished: false });

/** The next test to play, or null when the run is over. */
export function currentSlot(s: RoundsState): { area: AreaId; level: Level } | null {
  if (s.finished || s.pending.length === 0) return null;
  return { area: s.pending[0], level: s.round };
}

/** Record the outcome of the current slot and move on. */
export function recordOutcome(s: RoundsState, outcome: Outcome): RoundsState {
  if (s.finished || s.pending.length === 0) return s;
  const [area, ...rest] = s.pending;
  const passed = outcome === "pass" ? [...s.passed, area] : s.passed;
  if (rest.length > 0) return { ...s, pending: rest, passed };
  // round over
  if (passed.length === 0 || s.round === 4) return { round: s.round, pending: [], passed, finished: true };
  return { round: (s.round + 1) as Level, pending: [...passed].sort((a, b) => a - b), passed: [], finished: false };
}

/** True when `next` starts a new round compared with `prev` (show the round intro). */
export const startsNewRound = (prev: RoundsState, next: RoundsState) => !next.finished && next.round !== prev.round;

/** Highest level passed per area from an ordered list of (area, level, outcome). 0 = none. */
export function passedLevels(history: { area: AreaId; level: Level; outcome: Outcome }[]): Record<AreaId, 0 | Level> {
  const out: Record<AreaId, 0 | Level> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const h of history) if (h.outcome === "pass" && h.level > out[h.area]) out[h.area] = h.level;
  return out;
}


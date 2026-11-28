import { describe, expect, it } from "vitest";
import type { AreaId, Level, Outcome } from "../test-types";
import { estimateArea } from "./estimate";
import { currentSlot, passedLevels, recordOutcome, startRounds, startsNewRound } from "./rounds";

function play(outcomes: (area: AreaId, level: Level) => Outcome) {
  let state = startRounds();
  const played: { area: AreaId; level: Level; outcome: Outcome }[] = [];
  const intros: Level[] = [];
  while (true) {
    const slot = currentSlot(state);
    if (!slot) break;
    const outcome = outcomes(slot.area, slot.level);
    played.push({ ...slot, outcome });
    const next = recordOutcome(state, outcome);
    if (startsNewRound(state, next)) intros.push(next.round);
    state = next;
  }
  return { state, played, intros };
}

describe("rounds", () => {
  it("plays all 20 slots in round order when everything passes", () => {
    const { state, played, intros } = play(() => "pass");
    expect(state.finished).toBe(true);
    expect(currentSlot(state)).toBeNull();
    expect(played.map((p) => `A${p.area}L${p.level}`)).toEqual([
      "A1L1", "A2L1", "A3L1", "A4L1", "A5L1",
      "A1L2", "A2L2", "A3L2", "A4L2", "A5L2",
      "A1L3", "A2L3", "A3L3", "A4L3", "A5L3",
      "A1L4", "A2L4", "A3L4", "A4L4", "A5L4",
    ]);
    expect(intros).toEqual([2, 3, 4]);
  });

  it("stops after 5 slots when everything fails at level 1", () => {
    const { state, played, intros } = play(() => "fail");
    expect(state.finished).toBe(true);
    expect(played.map((p) => `A${p.area}L${p.level}`)).toEqual(["A1L1", "A2L1", "A3L1", "A4L1", "A5L1"]);
    expect(intros).toEqual([]);
  });

  it("keeps only passed areas for each next round in ascending area order", () => {
    const { state, played, intros } = play((area, level) => {
      if (area === 1) return level <= 3 ? "pass" : "fail";
      if (area === 2) return "fail";
      return level === 1 ? "pass" : "fail";
    });
    expect(state.finished).toBe(true);
    expect(played.map((p) => `A${p.area}L${p.level}`)).toEqual([
      "A1L1", "A2L1", "A3L1", "A4L1", "A5L1",
      "A1L2", "A3L2", "A4L2", "A5L2",
      "A1L3",
      "A1L4",
    ]);
    expect(intros).toEqual([2, 3, 4]);

    const levels = passedLevels(played);
    expect(levels).toEqual({ 1: 3, 2: 0, 3: 1, 4: 1, 5: 1 });
    for (const area of [1, 2, 3, 4, 5] as AreaId[]) {
      const steps = played.filter((p) => p.area === area).map(({ level, outcome }) => ({ level, outcome }));
      expect(estimateArea(area, steps).level).toBe(levels[area]);
    }
  });

  it("returns a finished state unchanged from recordOutcome", () => {
    const { state } = play(() => "fail");
    expect(recordOutcome(state, "pass")).toBe(state);
  });
});


import { describe, expect, it } from "vitest";
import { GRACE_MS, HELP_COST, PASS_POINTS, POINTS_PER_SECOND, START_POINTS, TIME_LIMIT_MS } from "../config";
import { isTimedOut, passDeadlineMs, pointsAt, timeDecay } from "./points";

describe("points", () => {
  it("keeps START_POINTS during the grace period and first partial second after", () => {
    expect(pointsAt(0, false)).toBe(START_POINTS);
    expect(pointsAt(GRACE_MS - 1, false)).toBe(START_POINTS);
    expect(pointsAt(GRACE_MS + 999, false)).toBe(START_POINTS);
    expect(pointsAt(GRACE_MS + 1000, false)).toBe(START_POINTS - POINTS_PER_SECOND);
  });

  it("subtracts HELP_COST once when help is used and clamps at 0", () => {
    expect(pointsAt(0, true)).toBe(Math.max(0, START_POINTS - HELP_COST));
    expect(pointsAt(120_000, true)).toBe(0);
    expect(timeDecay(0)).toBe(0);
  });

  it("matches passDeadlineMs across all active times and help states", () => {
    for (const helpUsed of [false, true]) {
      const deadline = passDeadlineMs(helpUsed);
      for (let ms = 0; ms <= TIME_LIMIT_MS + 1000; ms += 250) {
        expect(pointsAt(ms, helpUsed) >= PASS_POINTS).toBe(ms < deadline);
      }
    }
  });

  it("times out at TIME_LIMIT_MS", () => {
    expect(isTimedOut(TIME_LIMIT_MS - 1)).toBe(false);
    expect(isTimedOut(TIME_LIMIT_MS)).toBe(true);
  });

  // update when config.ts is tuned
  describe("default numbers", () => {
    it.each([
      [0, false, 100],
      [4_999, false, 100],
      [5_999, false, 100],
      [6_000, false, 97],
      [25_999, false, 40],
      [26_000, false, 37],
      [0, true, 70],
      [15_999, true, 40],
      [16_000, true, 37],
      [38_999, false, 1],
      [39_000, false, 0],
      [120_000, true, 0],
    ] as [number, boolean, number][])("pointsAt(%i, %s) === %i", (ms, help, expected) => {
      expect(pointsAt(ms, help)).toBe(expected);
    });

    it("has expected default deadlines and time limit", () => {
      expect(isTimedOut(38_999)).toBe(false);
      expect(isTimedOut(39_000)).toBe(true);
      expect(passDeadlineMs(false)).toBe(26_000);
      expect(passDeadlineMs(true)).toBe(16_000);
      expect(TIME_LIMIT_MS).toBe(39_000);
    });
  });
});


import { describe, expect, it } from "vitest";
import { activeMs, isPaused, pauseClock, resumeClock, startClock } from "./clock";

describe("clock", () => {
  it("tracks active time and excludes paused intervals", () => {
    const c0 = startClock(1_000);
    expect(isPaused(c0)).toBe(false);
    expect(activeMs(c0, 4_000)).toBe(3_000);

    const c1 = pauseClock(c0, 4_000);
    expect(isPaused(c1)).toBe(true);
    expect(activeMs(c1, 9_000)).toBe(3_000);

    const c2 = resumeClock(c1, 9_000);
    expect(isPaused(c2)).toBe(false);
    expect(activeMs(c2, 10_000)).toBe(4_000);
  });

  it("treats double pause and double resume as no-ops", () => {
    const c0 = startClock(1_000);
    expect(resumeClock(c0, 2_000)).toBe(c0);

    const c1 = pauseClock(c0, 4_000);
    expect(pauseClock(c1, 6_000)).toBe(c1);
    expect(activeMs(resumeClock(pauseClock(c1, 6_000), 9_000), 10_000)).toBe(4_000);
  });

  it("never returns a negative duration", () => {
    const c0 = startClock(5_000);
    expect(activeMs(c0, 1_000)).toBe(0);
  });
});


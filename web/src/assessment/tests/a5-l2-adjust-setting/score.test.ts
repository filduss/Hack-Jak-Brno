import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { DEFAULTS, initialState, score, type Settings } from "./score";

const run = (variant: number, over: Partial<Settings>) => score({ ...initialState(), settings: { ...DEFAULTS, ...over } }, VARIANTS[variant]).score;

describe("A5-L2 score", () => {
  it.each([
    [0, { zoom: 150 }, 1],
    [0, { zoom: 115 }, 0.5],
    [0, { zoom: 150, highContrast: true }, 0.8],
    [0, { zoom: 150, dark: true, dictation: true }, 0.6],
    [0, { dark: true }, 0],
    [1, { night: true }, 1],
    [1, { dark: true, night: true }, 1],
    [2, { dictation: true }, 1],
    [2, {}, 0],
  ] as [number, Partial<Settings>, number][])("variant %i %j → %d", (variant, over, expected) => {
    expect(run(variant, over)).toBeCloseTo(expected);
  });
});

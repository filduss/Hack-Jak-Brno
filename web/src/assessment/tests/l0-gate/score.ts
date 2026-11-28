import type { TestReport } from "../../test-types";

export interface VariantData {
  button: { x: number; y: number }; // top-left of the 160×160 button
  circle: { x: number; y: number }; // top-left of the 100×100 circle
  square: { x: number; y: number }; // top-left of the 180×180 square
  number: string; // 3 digits
}
export interface State {
  stepsDone: 0 | 1 | 2 | 3;
  stepTimesMs: number[]; // ms since mount at which each step was completed
  wrongNumberAttempts: number;
  modality: "touch" | "mouse" | "keyboard" | null;
}
export const initialState = (): State => ({ stepsDone: 0, stepTimesMs: [], wrongNumberAttempts: 0, modality: null });

export function score(s: State, _v?: VariantData): TestReport {
  return {
    score: s.stepsDone / 3,
    details: { stepsDone: s.stepsDone, stepTimesMs: s.stepTimesMs, wrongNumberAttempts: s.wrongNumberAttempts, modality: s.modality },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

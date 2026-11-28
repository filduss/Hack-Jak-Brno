import type { TestReport } from "../../test-types";

// The screen is black: the monitor, the computer or both are switched off. Fix: press the power button
// of whatever is off, judged by its light (and the monitor's "Žádný signál" message). Pure; both layouts.
export type Cause = "monitorOff" | "pcOff" | "bothOff";
export type Pc = "off" | "booting" | "on";
export interface VariantData {
  cause: Cause;
  place: string; // shown on the login screen once it works
}
export interface State {
  monitorOn: boolean;
  pc: Pc;
  /** Ordered log: "monitor", "pc", "keyboard", "mouse". */
  presses: string[];
  /** Presses that changed nothing or switched something off. */
  wrongPresses: number;
}

export const initialState = (v: VariantData): State => ({
  monitorOn: v.cause === "pcOff",
  pc: v.cause === "monitorOff" ? "on" : "off",
  presses: [],
  wrongPresses: 0,
});

export type Action = { type: "monitor" } | { type: "pc" } | { type: "bootDone" } | { type: "keyboard" } | { type: "mouse" };

export const isWorking = (s: State) => s.monitorOn && s.pc === "on";

export function step(s: State, a: Action): State {
  if (isWorking(s) && a.type !== "monitor") return s; // done; only switching the monitor off again changes it
  switch (a.type) {
    case "monitor": // toggles, as on a real monitor
      return {
        ...s,
        monitorOn: !s.monitorOn,
        presses: [...s.presses, "monitor"],
        wrongPresses: s.wrongPresses + (s.monitorOn ? 1 : 0),
      };
    case "pc": // a running PC ignores the short press here; booting continues
      return s.pc === "off"
        ? { ...s, pc: "booting", presses: [...s.presses, "pc"] }
        : {
            ...s,
            presses: [...s.presses, "pc"],
            wrongPresses: s.wrongPresses + (s.pc === "on" ? 1 : 0),
          };
    case "bootDone":
      return s.pc === "booting" ? { ...s, pc: "on" } : s;
    case "keyboard":
    case "mouse": // nothing is asleep, so this never helps
      return {
        ...s,
        presses: [...s.presses, a.type],
        wrongPresses: s.wrongPresses + 1,
      };
  }
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. Keyboard, mouse and switching the monitor
 *  off again are only looking around (reversible), so they stay neutral. */
export const WRONG_ACTIONS = {
  pcWhileOn: "Stiskli jste tlačítko počítače, který už běžel. Tím se počítač vypíná.",
} as const satisfies Record<string, string>;
export type WrongAction = keyof typeof WRONG_ACTIONS;

/** Which marked wrong button an action is in the current state; null = fine or just looking. */
export function wrongActionOf(s: State, a: Action): WrongAction | null {
  if (isWorking(s)) return null;
  return a.type === "pc" && s.pc === "on" ? "pcWhileOn" : null;
}

export function score(s: State, v: VariantData): TestReport {
  return {
    score: isWorking(s) ? 1 : 0,
    details: {
      cause: v.cause,
      working: isWorking(s),
      monitorOn: s.monitorOn,
      pc: s.pc,
      presses: s.presses,
      wrongPresses: s.wrongPresses,
    },
  };
}

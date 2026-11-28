import type { TestReport } from "../../test-types";

export type ActionId = "lock" | "logout" | "sleep" | "shutdown" | "restart" | "closeNis" | "minimize";
export interface VariantData {
  instruction: string;
  toast: string;
  menuOrder: ActionId[]; // the 5 start-menu ids
}
export interface State {
  action: ActionId | null;
  menuOpened: boolean;
}
export const initialState = (): State => ({ action: null, menuOpened: false });

// Logout is as safe as lock (slower to come back, but safe). Sleep/shutdown/restart hide the record but
// lose work or depend on settings → ok. Closing the NIS window leaves the session open; minimising
// leaves the data one click away → fail.
export const VALUE: Record<ActionId, number> = { lock: 1, logout: 1, sleep: 0.5, shutdown: 0.5, restart: 0.5, closeNis: 0.2, minimize: 0 };

export function score(s: State, _v?: VariantData): TestReport {
  return { score: s.action ? VALUE[s.action] : 0, details: { action: s.action, menuOpened: s.menuOpened } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

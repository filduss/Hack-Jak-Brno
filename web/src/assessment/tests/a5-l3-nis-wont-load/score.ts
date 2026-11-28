import type { TestReport } from "../../test-types";

export type Cause = "clock" | "airplane" | "guestWifi";
export interface VariantData {
  cause: Cause;
  error: { icon: string; title: string; detail: string; code: string };
  intranetWorks: boolean; // what the Intranet tab shows before the fix
  wrongClock: string; // taskbar clock text before the fix
}
export type Wifi = "FN-HOST" | "FN-ZAMESTNANCI" | "Kavarna-Free" | null;
export interface Env {
  clockAuto: boolean;
  airplane: boolean;
  wifi: Wifi;
}
export interface State {
  env: Env;
  /** Ordered log: "reload", "restartBrowser", "clearCache", "openNetwork", "openClock", "intranetTab", "toggleAirplane", "connect:<ssid>", "toggleClockAuto", "helpdesk" */
  actions: string[];
  cluesChecked: string[]; // distinct of: "network", "clock", "intranet"
  nisLoaded: boolean;
  helpdeskCalled: boolean;
}

export function initialEnv(v: VariantData): Env {
  return {
    clockAuto: v.cause !== "clock",
    airplane: v.cause === "airplane",
    wifi: v.cause === "airplane" ? null : v.cause === "guestWifi" ? "FN-HOST" : "FN-ZAMESTNANCI",
  };
}
export const initialState = (v: VariantData): State => ({ env: initialEnv(v), actions: [], cluesChecked: [], nisLoaded: false, helpdeskCalled: false });

/** The NIS works when the clock is right, airplane mode is off and we are on the staff network. */
export function isFixed(e: Env): boolean {
  return e.clockAuto && !e.airplane && e.wifi === "FN-ZAMESTNANCI";
}

export function score(s: State, v: VariantData): TestReport {
  let value = 0;
  if (s.nisLoaded) value = 1;
  else if (s.helpdeskCalled) value = s.cluesChecked.length > 0 ? 0.6 : 0.4;
  return { score: value, details: { cause: v.cause, actions: s.actions, cluesChecked: s.cluesChecked, nisLoaded: s.nisLoaded, helpdeskCalled: s.helpdeskCalled } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {
  helpdesk: "Problém jste předali helpdesku, i když šel vyřešit na místě.",
  connectGuest: "Připojili jste se k síti pro hosty. NIS běží jen na síti FN-ZAMESTNANCI.",
  connectCafe: "Připojili jste se k otevřené cizí síti. Pracovní počítač na ni nepatří.",
  airplaneOn: "Zapnuli jste režim Letadlo. Tím se počítač odpojí od sítě.",
  clockAutoOff: "Vypnuli jste automatický čas. Se špatným časem se NIS nenačte.",
} as const satisfies Record<string, string>;
export type WrongAction = keyof typeof WRONG_ACTIONS;

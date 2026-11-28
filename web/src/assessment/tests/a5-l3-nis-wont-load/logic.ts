import type { State, WrongAction, Wifi } from "./score";

export type LogicAction =
  | { type: "reload" }
  | { type: "nisLoaded" }
  | { type: "restartBrowser" }
  | { type: "clearCache" }
  | { type: "openNetwork" }
  | { type: "openClock" }
  | { type: "intranetTab" }
  | { type: "toggleAirplane"; airplane: boolean }
  | { type: "reconnectAfterAirplane" }
  | { type: "connect"; ssid: Exclude<Wifi, null> }
  | { type: "toggleClockAuto"; clockAuto: boolean }
  | { type: "helpdesk" };

function appendAction(s: State, act: string): State {
  return { ...s, actions: [...s.actions, act] };
}

function addClue(s: State, clue: string): State {
  return s.cluesChecked.includes(clue) ? s : { ...s, cluesChecked: [...s.cluesChecked, clue] };
}

/** Pure state transition for A5-L3 across desktop and mobile shells. */
export function step(s: State, action: LogicAction): State {
  switch (action.type) {
    case "reload":
      return appendAction(s, "reload");
    case "nisLoaded":
      return { ...s, nisLoaded: true };
    case "restartBrowser":
      return appendAction(s, "restartBrowser");
    case "clearCache":
      return appendAction(s, "clearCache");
    case "openNetwork":
      return addClue(appendAction(s, "openNetwork"), "network");
    case "openClock":
      return addClue(appendAction(s, "openClock"), "clock");
    case "intranetTab":
      return addClue(appendAction(s, "intranetTab"), "intranet");
    case "toggleAirplane": {
      const next = appendAction(s, "toggleAirplane");
      return {
        ...next,
        env: { ...next.env, airplane: action.airplane, ...(action.airplane ? { wifi: null } : {}) },
      };
    }
    case "reconnectAfterAirplane":
      if (s.env.airplane || s.env.wifi !== null) return s;
      return { ...s, env: { ...s.env, wifi: "FN-ZAMESTNANCI" } };
    case "connect":
      return {
        ...appendAction(s, "connect:" + action.ssid),
        env: { ...s.env, wifi: action.ssid },
      };
    case "toggleClockAuto":
      return {
        ...appendAction(s, "toggleClockAuto"),
        env: { ...s.env, clockAuto: action.clockAuto },
      };
    case "helpdesk":
      return { ...appendAction(s, "helpdesk"), helpdeskCalled: true };
  }
}

/** Which marked wrong button an action is (score.ts WRONG_ACTIONS); null = a fix or a harmless
 *  diagnostic step (reload, restart browser, clear cache, opening panels and tabs are all fine). */
export function wrongActionOf(action: LogicAction): WrongAction | null {
  switch (action.type) {
    case "helpdesk":
      return "helpdesk";
    case "connect":
      return action.ssid === "FN-ZAMESTNANCI" ? null : action.ssid === "FN-HOST" ? "connectGuest" : "connectCafe";
    case "toggleAirplane":
      return action.airplane ? "airplaneOn" : null;
    case "toggleClockAuto":
      return action.clockAuto ? null : "clockAutoOff";
    default:
      return null;
  }
}

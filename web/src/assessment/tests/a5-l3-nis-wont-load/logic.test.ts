import { describe, expect, it } from "vitest";
import { step, wrongActionOf } from "./logic";
import { initialState, isFixed, score } from "./score";
import { VARIANTS } from "./variants";

describe("A5-L3 step logic", () => {
  it("fixes clock issue after checking clock clue and toggling automatic clock", () => {
    const v = VARIANTS[0];
    let s = initialState(v);
    expect(isFixed(s.env)).toBe(false);
    s = step(s, { type: "openClock" });
    s = step(s, { type: "toggleClockAuto", clockAuto: true });
    expect(s.cluesChecked).toEqual(["clock"]);
    expect(s.actions).toEqual(["openClock", "toggleClockAuto"]);
    expect(isFixed(s.env)).toBe(true);
    s = step(s, { type: "nisLoaded" });
    expect(score(s, v).score).toBe(1);
  });

  it("fixes airplane issue and reconnects to employee Wi-Fi", () => {
    const v = VARIANTS[1];
    let s = initialState(v);
    s = step(s, { type: "openNetwork" });
    s = step(s, { type: "toggleAirplane", airplane: false });
    expect(s.env.airplane).toBe(false);
    expect(isFixed(s.env)).toBe(false);
    s = step(s, { type: "reconnectAfterAirplane" });
    expect(s.env.wifi).toBe("FN-ZAMESTNANCI");
    expect(isFixed(s.env)).toBe(true);
  });

  it("fixes guest Wi-Fi issue by connecting to FN-ZAMESTNANCI", () => {
    const v = VARIANTS[2];
    let s = initialState(v);
    s = step(s, { type: "intranetTab" });
    s = step(s, { type: "openNetwork" });
    s = step(s, { type: "connect", ssid: "FN-ZAMESTNANCI" });
    expect(s.cluesChecked).toEqual(["intranet", "network"]);
    expect(isFixed(s.env)).toBe(true);
  });

  it("gives partial score on helpdesk call depending on clues checked", () => {
    const v = VARIANTS[0];
    const s1 = step(initialState(v), { type: "helpdesk" });
    expect(score(s1, v).score).toBe(0.4);
    let s2 = step(initialState(v), { type: "intranetTab" });
    s2 = step(s2, { type: "helpdesk" });
    expect(score(s2, v).score).toBe(0.6);
  });
  it("marks helpdesk, foreign networks, airplane on and clock auto off as wrong buttons; diagnostics stay free", () => {
    expect(wrongActionOf({ type: "helpdesk" })).toBe("helpdesk");
    expect(wrongActionOf({ type: "connect", ssid: "FN-HOST" })).toBe("connectGuest");
    expect(wrongActionOf({ type: "connect", ssid: "Kavarna-Free" })).toBe("connectCafe");
    expect(wrongActionOf({ type: "connect", ssid: "FN-ZAMESTNANCI" })).toBeNull();
    expect(wrongActionOf({ type: "toggleAirplane", airplane: true })).toBe("airplaneOn");
    expect(wrongActionOf({ type: "toggleAirplane", airplane: false })).toBeNull();
    expect(wrongActionOf({ type: "toggleClockAuto", clockAuto: false })).toBe("clockAutoOff");
    expect(wrongActionOf({ type: "toggleClockAuto", clockAuto: true })).toBeNull();
    for (const type of ["reload", "restartBrowser", "clearCache", "openNetwork", "openClock", "intranetTab"] as const)
      expect(wrongActionOf({ type })).toBeNull();
  });
});

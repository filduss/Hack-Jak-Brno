import { describe, expect, it } from "vitest";
import { judge } from "../../engine/outcome";
import { VARIANTS } from "./variants";
import { initialState, score, step, wrongActionOf, type Action, type State } from "./score";

const run = (i: number, ...as: Action["type"][]): State => as.reduce<State>((s, t) => step(s, { type: t } as Action), initialState(VARIANTS[i]));
const solved = (i: number, s: State) => judge(score(s, VARIANTS[i])) === "solved";

describe("A5-L1 power on", () => {
  it("variants: monitor off, computer off, both off", () => {
    expect(VARIANTS.map((v) => v.cause)).toEqual(["monitorOff", "pcOff", "bothOff"]);
    expect(solved(0, run(0))).toBe(false);
  });
  it("monitor off: pressing the monitor button solves it", () => {
    expect(solved(0, run(0, "monitor"))).toBe(true);
  });
  it("computer off: it boots, then it works", () => {
    const s = run(1, "pc");
    expect(s.pc).toBe("booting");
    expect(solved(1, s)).toBe(false);
    expect(solved(1, step(s, { type: "bootDone" }))).toBe(true);
  });
  it("both off: both buttons, any order", () => {
    expect(solved(2, run(2, "monitor", "pc", "bootDone"))).toBe(true);
    expect(solved(2, run(2, "pc", "bootDone", "monitor"))).toBe(true);
    expect(solved(2, run(2, "pc", "bootDone"))).toBe(false);
  });
  it("pressing the monitor button when it is on switches it off, and counts", () => {
    const s = run(1, "monitor");
    expect(s.monitorOn).toBe(false);
    expect(s.wrongPresses).toBe(1);
  });
  it("keyboard, mouse and a running computer's button change nothing", () => {
    const s = run(0, "keyboard", "mouse", "pc");
    expect(s.wrongPresses).toBe(3);
    expect(s.pc).toBe("on");
    expect(s.monitorOn).toBe(false);
  });
  it("only pressing a running computer's button is a marked wrong button", () => {
    expect(wrongActionOf(run(0), { type: "pc" })).toBe("pcWhileOn");
    expect(wrongActionOf(run(1), { type: "pc" })).toBe(null);
    expect(wrongActionOf(run(2, "pc"), { type: "pc" })).toBe(null); // still booting
    expect(wrongActionOf(run(1), { type: "monitor" })).toBe(null);
    expect(wrongActionOf(run(0), { type: "keyboard" })).toBe(null);
    expect(wrongActionOf(run(0, "monitor"), { type: "pc" })).toBe(null); // already working
  });
});

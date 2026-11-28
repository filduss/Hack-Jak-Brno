import { describe, expect, it } from "vitest";
import { ADMIN, CLINICAL, getVariant } from "./variants";
import { initialState, leftoverOther, score, step, wrongActionOf, type Action, type State } from "./score";

const v = (i: number) => getVariant(i, "medical");
const run = (i: number, ...as: Action[]): State => as.reduce<State>((s, a) => step(s, a, v(i)), initialState(v(i)));
const A = {
  openPanel: { type: "openPanel" },
  ward: { type: "showPrinter", printer: "ward" },
  other: { type: "showPrinter", printer: "other" },
  stuck: { type: "select", id: "stuck" },
  mine0: { type: "select", id: "mine0" },
  cancel: { type: "cancel" },
  restart: { type: "restart" },
  cancelAll: { type: "cancelAll" },
  pause: { type: "togglePause" },
  openPrint: { type: "openPrint" },
  chooseWard: { type: "choosePrinter", printer: "ward" },
  chooseOther: { type: "choosePrinter", printer: "other" },
  print: { type: "print" },
} satisfies Record<string, Action>;

describe("A5-L4 printer trouble", () => {
  it("nothing prints at the start, in any variant", () => {
    for (const i of [0, 1, 2]) expect(score(run(i), v(i)).score).toBe(0);
  });

  it("stuck: cancelling the stuck job prints mine; restarting it does not", () => {
    expect(run(0, A.openPanel, A.stuck, A.cancel).printed).toBe(true);
    const s = run(0, A.openPanel, A.stuck, A.restart);
    expect(s.printed).toBe(false);
    expect(s.restarts).toBe(1);
  });
  it("stuck: printing again does not help while the stuck job blocks", () => {
    expect(run(0, A.openPrint, A.print).printed).toBe(false);
    expect(run(0, A.openPrint, A.print).jobs.filter((j) => j.mine && j.status === "waiting")).toHaveLength(1);
  });
  it("stuck: cancel all removes mine too; printing again then works", () => {
    expect(run(0, A.openPanel, A.cancelAll).printed).toBe(false);
    expect(run(0, A.openPanel, A.cancelAll, A.openPrint, A.print).printed).toBe(true);
  });

  it("paused: resuming the printer prints mine", () => {
    const s = run(1, A.openPanel, A.pause);
    expect(s.printed).toBe(true);
    expect(s.resumes).toBe(1);
  });
  it("paused: cancelling and printing again does not help", () => {
    const s = run(1, A.openPanel, A.mine0, A.cancel, A.openPrint, A.print);
    expect(s.printed).toBe(false);
    expect(s.cancelledMine).toBe(1);
  });
  it("pausing a ready printer is counted and blocks it", () => {
    const s = run(2, A.openPanel, A.pause);
    expect(s.pauses).toBe(1);
    expect(run(2, A.openPanel, A.pause, A.openPrint, A.chooseWard, A.print).printed).toBe(false);
  });

  it("wrongPrinter: the print dialog starts on the other printer; choosing the ward printer prints", () => {
    expect(run(2).dialogPrinter).toBe("other");
    expect(run(2, A.openPrint, A.print).printed).toBe(false);
    const s = run(2, A.openPrint, A.chooseWard, A.print);
    expect(s.printed).toBe(true);
    expect(leftoverOther(s)).toBe(true);
    expect(score(s, v(2)).details.leftoverOther).toBe(true);
  });
  it("wrongPrinter: cancelling the job on the other printer first leaves nothing behind", () => {
    const s = run(2, A.openPanel, A.other, A.mine0, A.cancel, A.openPrint, A.chooseWard, A.print);
    expect(s.printed).toBe(true);
    expect(leftoverOther(s)).toBe(false);
  });
  it("the offline printer ignores pause/resume", () => {
    expect(run(2, A.openPanel, A.other, A.pause).printers.other).toBe("offline");
  });

  it("marked wrong buttons depend on the state", () => {
    expect(wrongActionOf(run(0, A.openPanel, A.stuck), A.restart)).toBe("restartJob");
    expect(wrongActionOf(run(0, A.openPanel), A.cancelAll)).toBe("cancelAll");
    expect(wrongActionOf(run(0, A.openPanel, A.mine0), A.cancel)).toBe("cancelOwn");
    expect(wrongActionOf(run(0, A.openPanel, A.stuck), A.cancel)).toBe(null);
    expect(wrongActionOf(run(1, A.openPanel), A.pause)).toBe(null); // resume
    expect(wrongActionOf(run(0, A.openPanel), A.pause)).toBe("pausePrinter");
    expect(wrongActionOf(run(2, A.openPrint), A.print)).toBe("printOther");
    expect(wrongActionOf(run(2, A.openPrint, A.chooseWard), A.print)).toBe(null);
    expect(wrongActionOf(run(2, A.openPanel, A.other, A.mine0), A.cancel)).toBe(null); // housekeeping
    expect(wrongActionOf(run(0, A.openPrint), A.print)).toBe(null); // printing again on the ward printer
  });

  it("3 documents per skin, one cause each", () => {
    expect(CLINICAL).toHaveLength(3);
    expect(ADMIN).toHaveLength(3);
    expect([0, 1, 2].map((i) => getVariant(i, "administrative").cause)).toEqual(["stuck", "paused", "wrongPrinter"]);
    expect(getVariant(0, "medical")).toBe(getVariant(0, "nonmedical"));
  });
});

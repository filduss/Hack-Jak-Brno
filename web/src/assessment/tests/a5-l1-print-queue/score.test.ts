import { describe, expect, it } from "vitest";
import { ADMIN, CLINICAL } from "./variants";
import { initialState, nextStep, score, step, type Action, type State } from "./score";

const v = CLINICAL[0];
const run = (...as: Action["type"][]): State =>
  as.reduce<State>((s, t) => step(s, t === "select" ? { type: "select", id: "stuck" } : ({ type: t } as Action), v), initialState(v));

describe("A5-L1 print queue", () => {
  it("print alone only queues the job", () => {
    const s = run("openPrint", "print");
    expect(s.printed).toBe(false);
    expect(s.jobs.find((j) => j.mine)?.status).toBe("waiting");
    expect(score(s).score).toBe(0);
  });
  it("cancelling the stuck job prints mine", () => {
    const s = run("openPrint", "print", "openQueue", "select", "cancel");
    expect(s.printed).toBe(true);
    expect(score(s).score).toBe(1);
  });
  it("cancelling first, then printing also works", () => {
    expect(run("openQueue", "select", "cancel", "openPrint", "print").printed).toBe(true);
  });
  it("restarting the stuck job does not help", () => {
    const s = run("openPrint", "print", "openQueue", "select", "restart");
    expect(s.printed).toBe(false);
    expect(s.restarts).toBe(1);
  });
  it("cancel all removes my job too, printing again then works", () => {
    const s = run("openPrint", "print", "openQueue", "cancelAll");
    expect(s.printed).toBe(false);
    expect(run("openPrint", "print", "openQueue", "cancelAll", "openPrint", "print").printed).toBe(true);
  });
  it("cancelling my own job is counted and the job can be printed again", () => {
    let s = run("openPrint", "print", "openQueue");
    s = step(s, { type: "select", id: s.jobs.find((j) => j.mine)!.id }, v);
    s = step(s, { type: "cancel" }, v);
    expect(s.cancelledMine).toBe(1);
    s = step(step(s, { type: "print" }, v), { type: "select", id: "stuck" }, v);
    expect(step(s, { type: "cancel" }, v).printed).toBe(true);
  });
  it("printing twice keeps one waiting job", () => {
    expect(run("print", "print").jobs.filter((j) => j.mine)).toHaveLength(1);
  });
  it("help walks through the steps", () => {
    expect(nextStep(run())).toBe("print");
    expect(nextStep(run("openPrint"))).toBe("printButton");
    expect(nextStep(run("print"))).toBe("queue");
    expect(nextStep(run("print", "openQueue"))).toBe("stuck");
    expect(nextStep(run("print", "openQueue", "select"))).toBe("cancel");
  });
  it("3 variants per skin", () => {
    expect(CLINICAL).toHaveLength(3);
    expect(ADMIN).toHaveLength(3);
  });
});

import { describe, expect, it } from "vitest";
import { ADMIN, CLINICAL } from "./variants";
import { initialState, score, step, wrongActionOf, type Action, type State } from "./score";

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
  it("marks restart, cancel all, cancelling my own job and PDF export as wrong buttons", () => {
    const queued = run("openPrint", "print", "openQueue");
    expect(wrongActionOf(queued, { type: "cancelAll" })).toBe("cancelAll");
    expect(wrongActionOf(queued, { type: "exportPdf" })).toBe("exportPdf");
    expect(wrongActionOf(step(queued, { type: "select", id: "stuck" }, v), { type: "restart" })).toBe("restartJob");
    const mine = step(queued, { type: "select", id: queued.jobs.find((j) => j.mine)!.id }, v);
    expect(wrongActionOf(mine, { type: "cancel" })).toBe("cancelOwn");
    // The good path and looking around are never marked.
    const stuck = step(queued, { type: "select", id: "stuck" }, v);
    expect(wrongActionOf(stuck, { type: "cancel" })).toBeNull();
    for (const t of ["openPrint", "closePrint", "print", "openQueue", "closeQueue"] as const) expect(wrongActionOf(queued, { type: t })).toBeNull();
  });
  it("printing twice keeps one waiting job", () => {
    expect(run("print", "print").jobs.filter((j) => j.mine)).toHaveLength(1);
  });
  it("3 variants per skin", () => {
    expect(CLINICAL).toHaveLength(3);
    expect(ADMIN).toHaveLength(3);
  });
});

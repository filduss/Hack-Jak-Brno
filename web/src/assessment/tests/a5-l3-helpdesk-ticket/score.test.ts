import { describe, expect, it } from "vitest";
import { judge } from "../../engine/outcome";
import { ORDER, VARIANTS } from "./variants";
import { initialState, score, send, togglePick, type State } from "./score";

const v = VARIANTS[0];
const st = (picked: string[]): State => ({ ...initialState(), picked });

describe("A5-L3 helpdesk ticket score", () => {
  it("the four needed facts → solved", () => {
    expect(score(st(["f1", "f2", "f3", "f4"]), v).score).toBe(1);
    expect(judge(score(st(["f1", "f2", "f3", "f4"]), v))).toBe("solved");
  });
  it("a password included → not solved and reported", () => {
    const r = score(st(["f1", "f2", "f3", "f4", "f7"]), v);
    expect(r.score).toBeCloseTo(0.875);
    expect(r.details.secrets).toEqual(["f7"]);
    expect(judge(r)).toBe("wrong");
  });
  it("missing a fact → not solved", () => {
    expect(score(st(["f1", "f2", "f3"]), v).score).toBeCloseTo(0.75);
  });
  it("sending locks the ticket", () => {
    const s = send(togglePick(initialState(), "f1"));
    expect(togglePick(s, "f2").picked).toEqual(["f1"]);
  });
});

describe("A5-L3 variants", () => {
  it.each(VARIANTS.map((x, i) => [i, x] as const))("variant %i: 4 needed, 2 noise, 2 secret; order lists each fact once", (i, x) => {
    expect(x.facts.filter((f) => f.kind === "needed")).toHaveLength(4);
    expect(x.facts.filter((f) => f.kind === "noise")).toHaveLength(2);
    expect(x.facts.filter((f) => f.kind === "secret")).toHaveLength(2);
    expect([...ORDER[i]].sort()).toEqual(x.facts.map((f) => f.id).sort());
  });
});

import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, place, score, type Channel, type State } from "./score";

const v = VARIANTS[0];
const st = (p: Record<string, Channel | null>): State => ({ placement: p, changes: 0 });

describe("A2-L2 score (variant 0)", () => {
  it("all correct → 1", () => {
    const r = score(st({ s1: "phone", s2: "chat", s3: "email" }), v);
    expect(r.score).toBe(1);
    expect(r.criticalError).toBeFalsy();
  });
  it("one correct → 0.333, not critical", () => {
    const r = score(st({ s1: "phone", s2: "email", s3: "chat" }), v);
    expect(r.score).toBeCloseTo(1 / 3);
    expect(r.criticalError).toBeFalsy();
  });
  it("urgent by e-mail → score < 1, not critical, urgentByEmail in details", () => {
    const r = score(st({ s1: "email", s2: "chat", s3: "phone" }), v);
    expect(r.score).toBeCloseTo(1 / 3);
    expect(r.criticalError).toBeFalsy();
    expect(r.details.urgentByEmail).toBe(true);
  });
  it("time-out with one placed", () => expect(score(st({ s1: "phone", s2: null, s3: null }), v).score).toBeCloseTo(1 / 3));
  it("nothing placed → 0", () => {
    const r = score(initialState(v), v);
    expect(r.score).toBe(0);
    expect(r.criticalError).toBeFalsy();
  });
});

describe("place", () => {
  it("swaps: a situation already on the channel goes back", () => {
    const s = place(place(initialState(v), "s1", "phone"), "s2", "phone");
    expect(s.placement).toEqual({ s1: null, s2: "phone", s3: null });
    expect(s.changes).toBe(2);
  });
  it("moving a placed situation frees its old channel", () => {
    const s = place(place(initialState(v), "s1", "phone"), "s1", "chat");
    expect(s.placement.s1).toBe("chat");
  });
});

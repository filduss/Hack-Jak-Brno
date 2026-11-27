import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, score, type State } from "./score";

const v = VARIANTS[0];
const sent = (over: Partial<State>): State => ({ ...initialState(), sent: true, ...over });

describe("A2-L1 score (variant 0)", () => {
  it("sent with f2 → 1", () => expect(score(sent({ sentAttached: ["f2"] }), v).score).toBe(1));
  it("sent with f2 and text → 1", () => expect(score(sent({ sentAttached: ["f2"], sentText: "Tady" }), v).score).toBe(1));
  it("sent with near file → 0.3", () => expect(score(sent({ sentAttached: ["f1"] }), v).score).toBe(0.3));
  it("sent with unrelated → 0.1", () => expect(score(sent({ sentAttached: ["f4"] }), v).score).toBe(0.1));
  it("sent text only → 0", () => expect(score(sent({ sentText: "ahoj" }), v).score).toBe(0));
  it("attached but not sent → 0", () => expect(score({ ...initialState(), attached: ["f2"] }, v).score).toBe(0));
  it("every variant has exactly one correct file", () => {
    for (const x of VARIANTS) expect(x.files.filter((f) => f.role === "correct")).toHaveLength(1);
  });
});

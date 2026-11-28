import { describe, expect, it } from "vitest";
import { VARIANTS } from "./variants";
import { initialState, matchedIds, score, type Actions, type Condition, type State } from "./score";

const c = (field: Condition["field"], value: string): Condition => ({ field, op: "contains", value });
const a = (over: Partial<Actions>): Actions => ({ ...initialState().actions, ...over });
const st = (conditions: Condition[], actions: Actions): State => ({ conditions, actions, saved: false });
const RED_ALERT = { flag: true, flagColor: "red" as const, alert: true };

describe("A3-L3 score (variant 0)", () => {
  const v = VARIANTS[0];
  it("exact conditions + red + alert → 1", () => {
    expect(score(st([c("from", "laborator"), c("subject", "kriticka hodnota")], a(RED_ALERT)), v).score).toBeCloseTo(1);
  });
  it("case and diacritics are ignored", () => {
    expect(score(st([c("from", "LABORATOR"), c("subject", "KRITICKÁ HODNOTA")], a(RED_ALERT)), v).score).toBeCloseTo(1);
  });
  it("subject KRITICKÁ only → 0.76", () => {
    expect(score(st([c("subject", "KRITICKÁ")], a(RED_ALERT)), v).score).toBeCloseTo(0.76);
  });
  it("from only → 0.76", () => {
    expect(score(st([c("from", "laborator")], a(RED_ALERT)), v).score).toBeCloseTo(0.76);
  });
  it("subject only, red only → 0.56", () => {
    expect(score(st([c("subject", "KRITICKÁ")], a({ flag: true, flagColor: "red" })), v).score).toBeCloseTo(0.56);
  });
  it("no conditions → 0.4", () => {
    expect(score(st([], a(RED_ALERT)), v).score).toBeCloseTo(0.4);
  });
  it("exact + move to Archiv → 0.8", () => {
    expect(score(st([c("from", "laborator"), c("subject", "kriticka hodnota")], a({ ...RED_ALERT, move: true, moveFolder: "archiv" })), v).score).toBeCloseTo(0.8);
  });
  it("an action the instruction did not ask for is not solved", () => {
    const v1 = VARIANTS[1]; // required: move to transfuze + alert, no flag
    const conds = [c("from", "x")];
    expect(score(st(conds, a({ move: true, moveFolder: "transfuze", alert: true, flag: true })), v1).details.extra).toEqual(["flag"]);
    expect(score(st([c("from", "laborator"), c("subject", "kriticka hodnota")], a({ ...RED_ALERT })), v).details.extra).toEqual([]);
  });
  it("delete is critical", () => {
    expect(score(st([c("from", "laborator"), c("subject", "kriticka hodnota")], a({ ...RED_ALERT, del: true })), v).criticalError).toBe(true);
  });
});

describe("matchedIds", () => {
  it("empty values match nothing", () => expect(matchedIds([c("from", ""), c("subject", "  ")], VARIANTS[0].inbox)).toEqual([]));
  it("v2 body rule finds m4", () => expect(matchedIds([c("body", "odstavka")], VARIANTS[2].inbox)).toContain("m4"));
  it("notContains and equals work", () => {
    const inbox = VARIANTS[0].inbox;
    expect(matchedIds([{ field: "from", op: "equals", value: "it@fnbrno.cz" }], inbox)).toEqual(["m6"]);
    expect(matchedIds([{ field: "from", op: "notContains", value: "fnbrno" }], inbox)).toEqual([]);
  });
});

describe("variant data", () => {
  it("bodies do not contain the subject keyword (except v2 m4)", () => {
    const kws = ["kriticka hodnota", "urgentni", "odstavka"];
    VARIANTS.forEach((v, i) => {
      v.inbox.forEach((m) => {
        const body = m.body.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
        if (!(i === 2 && m.id === "m4")) expect(body).not.toContain(kws[i]);
      });
    });
  });
});

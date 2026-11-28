import type { TestReport } from "../../test-types";
import { normalize } from "../_shared";

export type FieldKey = "from" | "subject" | "body";
export type Op = "contains" | "equals" | "notContains";
export interface Condition {
  field: FieldKey;
  op: Op;
  value: string;
}
export interface Msg {
  id: string;
  from: string;
  subject: string;
  body: string;
}
export interface Actions {
  flag: boolean;
  flagColor: "red" | "orange" | "green" | "blue";
  alert: boolean;
  move: boolean;
  moveFolder: "lab" | "transfuze" | "nis" | "archiv";
  del: boolean;
}
export interface Required {
  flagColor?: Actions["flagColor"];
  alert?: boolean;
  moveFolder?: Actions["moveFolder"];
}
export interface VariantData {
  instruction: string;
  inbox: Msg[];
  keyed: string[];
  required: Required;
}
export interface State {
  conditions: Condition[];
  actions: Actions;
  saved: boolean;
}
export const initialState = (): State => ({
  conditions: [
    { field: "from", op: "contains", value: "" },
    { field: "subject", op: "contains", value: "" },
  ],
  actions: { flag: false, flagColor: "red", alert: false, move: false, moveFolder: "lab", del: false },
  saved: false,
});

const norm = (s: string) => normalize(s).trim();

export function matches(c: Condition, m: Msg): boolean {
  const hay = norm(m[c.field]);
  const needle = norm(c.value);
  if (c.op === "contains") return hay.includes(needle);
  if (c.op === "equals") return hay === needle;
  return !hay.includes(needle);
}

/** Conditions with an empty value are ignored. No active condition → matches nothing. All active conditions are ANDed. */
export function matchedIds(conds: Condition[], inbox: Msg[]): string[] {
  const active = conds.filter((c) => norm(c.value) !== "");
  if (!active.length) return [];
  return inbox.filter((m) => active.every((c) => matches(c, m))).map((m) => m.id);
}

function f1(m: string[], k: string[]) {
  if (!m.length) return 0;
  const tp = m.filter((x) => k.includes(x)).length;
  if (!tp) return 0;
  const p = tp / m.length;
  const r = tp / k.length;
  return (2 * p * r) / (p + r);
}

/** Ticked flag / alert that the instruction did not ask for (a wrong move is counted separately). */
export function extraActions(a: Actions, req: Required): ("flag" | "alert")[] {
  const out: ("flag" | "alert")[] = [];
  if (a.flag && !req.flagColor) out.push("flag");
  if (a.alert && !req.alert) out.push("alert");
  return out;
}

export function score(s: State, v: VariantData): TestReport {
  const m = matchedIds(s.conditions, v.inbox);
  const exact = m.length === v.keyed.length && m.every((x) => v.keyed.includes(x));
  const conditionScore = exact ? 1 : 0.75 * f1(m, v.keyed);
  const req = v.required;
  const reqChecks: boolean[] = [];
  if (req.flagColor) reqChecks.push(s.actions.flag && s.actions.flagColor === req.flagColor);
  if (req.alert) reqChecks.push(s.actions.alert);
  if (req.moveFolder) reqChecks.push(s.actions.move && s.actions.moveFolder === req.moveFolder);
  let actionScore = reqChecks.filter(Boolean).length / reqChecks.length;
  const wrongMove = s.actions.move && s.actions.moveFolder !== req.moveFolder; // includes "move" when not required
  if (wrongMove) actionScore -= 0.5;
  // An action the instruction did not ask for (flag or alert) is a bad solution since 2026-11-28.
  const extra = extraActions(s.actions, req);
  if (extra.length) actionScore -= 0.25 * extra.length;
  actionScore = Math.max(0, actionScore);
  return {
    score: 0.6 * conditionScore + 0.4 * actionScore,
    criticalError: s.actions.del,
    details: { conditions: s.conditions, actions: s.actions, matched: m, conditionScore, actionScore, extra },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

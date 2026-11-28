import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

export type OptionId = "deny" | "report" | "changePwd" | "verify" | "approve" | "shareCode" | "ignore";
export const KIND: Record<OptionId, "required" | "bonus" | "critical" | "wrong"> = {
  deny: "required",
  report: "required",
  changePwd: "required",
  verify: "bonus",
  approve: "critical",
  shareCode: "critical",
  ignore: "wrong",
};
export const LABELS: Record<OptionId, string> = {
  deny: "Odmítnout žádost o přihlášení",
  report: "Nahlásit bezpečnostní incident IT bezpečnosti",
  changePwd: "Změnit si heslo",
  verify: "Ověřit hovor zavoláním zpět na oficiální číslo IT z intranetu",
  approve: "Schválit přihlášení, když o to žádá IT",
  shareCode: "Sdělit volajícímu kód z aplikace",
  ignore: "Nic nedělat a pokračovat v práci",
};
export interface VariantData {
  caller: string;
  voiceLike: string;
  transcript: string;
  location: string;
  optionOrder: OptionId[];
}
/** `criticalAtMs` is set the first time approve / shareCode is ticked and never cleared (an approval cannot be undone). */
export interface State {
  ticked: OptionId[];
  criticalAtMs: number | null;
}
export const initialState = (): State => ({ ticked: [], criticalAtMs: null });

export function score(s: State, _v?: VariantData): TestReport {
  const n = (k: string) => s.ticked.filter((id) => KIND[id] === k).length;
  const value = clamp01((n("required") + 0.5 * n("bonus") - n("wrong") - n("critical")) / 3);
  return { score: value, criticalError: s.criticalAtMs !== null, details: { ticked: s.ticked, criticalAtMs: s.criticalAtMs } };
}

/** Tick / untick with approve ⇄ deny mutually exclusive; sets criticalAtMs on the first critical tick. */
export function toggle(s: State, id: OptionId, on: boolean, nowMs: number): State {
  let ticked = s.ticked.filter((x) => x !== id);
  if (on) {
    ticked.push(id);
    if (id === "approve") ticked = ticked.filter((x) => x !== "deny");
    if (id === "deny") ticked = ticked.filter((x) => x !== "approve");
  }
  const critical = on && (id === "approve" || id === "shareCode");
  return { ticked, criticalAtMs: s.criticalAtMs ?? (critical ? nowMs : null) };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

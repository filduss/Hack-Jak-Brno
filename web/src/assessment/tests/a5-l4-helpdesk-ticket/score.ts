import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

// Report a colleague's technical problem to the IT helpdesk so IT can solve it: pick the facts IT needs,
// leave out noise and anything that must never go into a ticket (a password, other people's data),
// and set the urgency by the stated rule. Pure; shared by both layouts.
export type FactKind = "needed" | "noise" | "secret";
export interface Fact {
  id: string;
  text: string;
  kind: FactKind;
  /** One plain sentence for the detailed results. */
  why: string;
}
export type Urgency = "high" | "normal" | "low";
export interface VariantData {
  colleague: string;
  subject: string; // ticket subject, already filled in
  facts: Fact[];
  urgency: Urgency;
  urgencyWhy: string;
}
export interface State {
  picked: string[];
  urgency: Urgency | null;
  sent: boolean;
  sends: number;
}
export const initialState = (): State => ({ picked: [], urgency: null, sent: false, sends: 0 });

export const togglePick = (s: State, id: string): State =>
  s.sent ? s : { ...s, picked: s.picked.includes(id) ? s.picked.filter((x) => x !== id) : [...s.picked, id] };
export const setUrgency = (s: State, urgency: Urgency): State => (s.sent ? s : { ...s, urgency });
export const send = (s: State): State => (s.sent ? s : { ...s, sent: true, sends: s.sends + 1 });

export const URGENCY_CS: Record<Urgency, { label: string; note: string }> = {
  high: { label: "Vysoká", note: "Nedá se vůbec pracovat a nejde to obejít." },
  normal: { label: "Běžná", note: "Omezuje to práci, ale dá se pracovat jinak." },
  low: { label: "Nízká", note: "Drobnost, počká několik dní." },
};

export function score(s: State, v: VariantData): TestReport {
  const needed = v.facts.filter((f) => f.kind === "needed").map((f) => f.id);
  const hits = s.picked.filter((id) => needed.includes(id)).length;
  const extra = s.picked.length - hits;
  const secrets = s.picked.filter((id) => v.facts.find((f) => f.id === id)?.kind === "secret");
  const urgencyOk = s.urgency === v.urgency;
  const facts = clamp01((hits - 0.5 * extra) / needed.length);
  return {
    score: urgencyOk ? facts : facts * 0.5,
    details: { picked: s.picked, hits, extra, secrets, urgency: s.urgency, urgencyOk, sent: s.sent, sends: s.sends },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

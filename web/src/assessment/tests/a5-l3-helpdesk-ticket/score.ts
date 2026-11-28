import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

// Report a colleague's technical problem to the IT helpdesk so IT can solve it: pick the facts IT needs,
// leave out noise and anything that must never go into a ticket (a password, other people's data).
// No urgency to set: that made the old L4 version harder than this level needs. Pure; shared by both layouts.
export type FactKind = "needed" | "noise" | "secret";
export interface Fact {
  id: string;
  text: string;
  kind: FactKind;
  /** One plain sentence for the detailed results. */
  why: string;
}
export interface VariantData {
  colleague: string;
  subject: string; // ticket subject, already filled in
  facts: Fact[];
}
export interface State {
  picked: string[];
  sent: boolean;
  sends: number;
}
export const initialState = (): State => ({
  picked: [],
  sent: false,
  sends: 0,
});

export const togglePick = (s: State, id: string): State =>
  s.sent
    ? s
    : {
        ...s,
        picked: s.picked.includes(id) ? s.picked.filter((x) => x !== id) : [...s.picked, id],
      };
export const send = (s: State): State => (s.sent ? s : { ...s, sent: true, sends: s.sends + 1 });

export function score(s: State, v: VariantData): TestReport {
  const needed = v.facts.filter((f) => f.kind === "needed").map((f) => f.id);
  const hits = s.picked.filter((id) => needed.includes(id)).length;
  const extra = s.picked.length - hits;
  const secrets = s.picked.filter((id) => v.facts.find((f) => f.id === id)?.kind === "secret");
  return {
    score: clamp01((hits - 0.5 * extra) / needed.length),
    details: {
      picked: s.picked,
      hits,
      extra,
      secrets,
      sent: s.sent,
      sends: s.sends,
    },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. None here: a wrong fact is judged at Odeslat. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

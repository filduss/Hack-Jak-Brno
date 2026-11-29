import type { TestReport } from "../../test-types";

// A4-L2: one e-mail, every part clickable, plus an "E-mail je v pořádku" button. One try.
// Scam: the sender address and the link both lead outside the hospital; clicking either one is enough.
// Legit: everything is on fnbrno.cz; the okay button solves it. Anything else ends the task quietly.
// Decision notes: docs/notes/2026-11-28-2008-filip-a4-l2-spot-the-clue.md, docs/notes/2026-11-28-2012-filip-a4-l2-legit-variants.md
export type Part = "sender" | "link" | "subject" | "date" | "body" | "signature" | "ok";
export interface VariantData {
  kind: "scam" | "legit";
  fromName: string;
  fromAddress: string; // scam: obviously not @fnbrno.cz (made-up look-alike, e.g. nys.xy); legit: @fnbrno.cz
  subject: string;
  date: string;
  paragraphs: string[]; // calm, ordinary wording: the clue is the address, not the tone
  link: { url: string; after: number }; // shown as written, after paragraph `after`
  signature: string;
}
export interface State {
  picked: Part | null;
}
export const initialState = (): State => ({ picked: null });

export const isRight = (p: Part, v: VariantData) => (v.kind === "scam" ? p === "sender" || p === "link" : p === "ok");

export function score(s: State, v: VariantData): TestReport {
  return { score: s.picked && isRight(s.picked, v) ? 1 : 0, details: { picked: s.picked, kind: v.kind } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

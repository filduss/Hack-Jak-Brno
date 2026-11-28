import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

// Review-only: a colleague's draft is shown read-only and the person marks the parts that need fixing
// before it is sent. Nothing can be sent or deleted, so there is no critical error (hand-test finding
// 2026-11-28: editing let people "fix" the mail by deleting everything).
export type Field = "to" | "cc" | "subject" | "body" | "attachment" | "security";
export interface Part {
  id: string;
  field: Field;
  text: string;
  /** Shown next to an address: "mimo FN". */
  external?: boolean;
  problem: boolean;
  /** One plain sentence for the detailed results: why it needs fixing, or why it is fine. */
  why: string;
}
export interface VariantData {
  colleague: string;
  request: string;
  parts: Part[];
}
export interface State {
  marked: string[];
}
export const initialState = (): State => ({ marked: [] });

export const toggle = (s: State, id: string): State => ({
  marked: s.marked.includes(id) ? s.marked.filter((m) => m !== id) : [...s.marked, id],
});

export function score(s: State, v: VariantData): TestReport {
  const problems = v.parts.filter((p) => p.problem).map((p) => p.id);
  const hits = s.marked.filter((id) => problems.includes(id)).length;
  const falsePositives = s.marked.length - hits;
  return {
    score: clamp01((hits - 0.5 * falsePositives) / problems.length),
    details: { marked: s.marked, hits, falsePositives },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

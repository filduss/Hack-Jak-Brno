import type { TestReport } from "../../test-types";

export type Channel = "phone" | "chat" | "email";
export interface Situation {
  id: string;
  text: string;
  correct: Channel;
  urgent: boolean;
}
export interface VariantData {
  situations: Situation[]; // exactly 3, one per channel
}
export interface State {
  placement: Record<string, Channel | null>;
  changes: number;
}
export const initialState = (v: VariantData): State => ({
  placement: Object.fromEntries(v.situations.map((s) => [s.id, null])),
  changes: 0,
});

/** Place a situation on a channel; a situation already there goes back to the left column. */
export function place(s: State, sid: string, ch: Channel): State {
  const placement = { ...s.placement };
  for (const [k, c] of Object.entries(placement)) if (c === ch && k !== sid) placement[k] = null;
  placement[sid] = ch;
  return { placement, changes: s.changes + 1 };
}

export function score(s: State, v: VariantData): TestReport {
  const correct = v.situations.filter((x) => s.placement[x.id] === x.correct).length;
  const urgent = v.situations.find((x) => x.urgent)!;
  return {
    score: correct / v.situations.length,
    criticalError: s.placement[urgent.id] === "email",
    details: { placement: s.placement, correct, changes: s.changes },
  };
}

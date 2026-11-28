import type { TestReport } from "../../test-types";

export type FormulaId = "sumRange" | "sumTwo" | "average" | "count";
export interface Formula {
  id: FormulaId;
  /** As typed into the cell (Czech Excel: function names in Czech, ";" between arguments). */
  code: string;
}
export interface VariantData {
  file: string;
  headers: { A: string; B: string };
  rows: { item: string; qty: number }[];
  /** Answer options in the order shown. */
  formulas: Formula[];
}
export interface State {
  choice: FormulaId | null;
}
export const initialState = (): State => ({ choice: null });

export const CORRECT: FormulaId = "sumRange";

export function score(s: State, _v?: VariantData): TestReport {
  return { score: s.choice === CORRECT ? 1 : 0, details: { choice: s.choice } };
}

/** What the formula would show in the total cell, so the person sees the effect of the choice. */
export function resultOf(id: FormulaId, v: VariantData): number {
  const q = v.rows.map((r) => r.qty);
  const sum = q.reduce((a, b) => a + b, 0);
  if (id === "sumRange") return sum;
  if (id === "sumTwo") return q[0] + q[q.length - 1];
  if (id === "average") return Math.round((sum / q.length) * 100) / 100;
  return q.length;
}

/** Row number of the total cell ("Celkem"): header is row 1, data rows start at 2. */
export const totalRow = (v: VariantData) => v.rows.length + 2;

export const fmt = (n: number) => n.toLocaleString("cs-CZ");

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

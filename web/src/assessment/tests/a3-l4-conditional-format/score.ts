import type { TestReport } from "../../test-types";

// Spreadsheet conditional formatting: the out-of-range values must highlight themselves (a rule on the
// whole value column), not be coloured by hand. Graded by effect, so any equivalent rule counts.
export type Op = "gt" | "lt" | "between" | "eq";
export type Col = "A" | "B" | "C";
export interface Row {
  a: string;
  b: string;
  value: number;
}
export interface VariantData {
  skin: "clinical" | "admin";
  file: string;
  headers: Record<Col, string>; // C = the value column
  rows: Row[];
  op: "gt" | "lt";
  threshold: number;
  /** "teploty nad 38 °C" for the instruction. */
  phrase: string;
}
export interface Selection {
  col: Col;
  from: number; // data row index, inclusive
  to: number;
}
export interface Rule extends Selection {
  op: Op;
  value: number;
  value2?: number;
}
export interface State {
  selection: Selection | null;
  rule: Rule | null;
  manualFill: string[]; // "C3" style keys (data row index)
  applied: boolean; // a rule or fill was applied since the last try
  rulesApplied: number;
}
export const initialState = (): State => ({ selection: null, rule: null, manualFill: [], applied: false, rulesApplied: 0 });

export const VALUE_COL: Col = "C";
export const cellKey = (col: Col, row: number) => `${col}${row}`;
export const columnSelection = (v: VariantData, col: Col): Selection => ({ col, from: 0, to: v.rows.length - 1 });

/** Click a cell; with shift, extend the selection within the same column. */
export function selectCell(s: Selection | null, col: Col, row: number, extend: boolean): Selection {
  if (extend && s && s.col === col) return { col, from: Math.min(s.from, row), to: Math.max(s.to, row) };
  return { col, from: row, to: row };
}

export const matches = (op: Op, x: number, a: number, b?: number) =>
  op === "gt" ? x > a : op === "lt" ? x < a : op === "eq" ? x === a : x >= Math.min(a, b ?? a) && x <= Math.max(a, b ?? a);

/** Data rows the rule highlights (only number cells can match, i.e. column C). */
export function highlightedRows(rule: Rule | null, v: VariantData): number[] {
  if (!rule || rule.col !== VALUE_COL) return [];
  const out: number[] = [];
  for (let i = rule.from; i <= rule.to; i++) if (matches(rule.op, v.rows[i].value, rule.value, rule.value2)) out.push(i);
  return out;
}
export const expectedRows = (v: VariantData) =>
  v.rows.flatMap((r, i) => (matches(v.op, r.value, v.threshold) ? [i] : []));

export const rangeOk = (rule: Rule | null, v: VariantData) =>
  !!rule && rule.col === VALUE_COL && rule.from === 0 && rule.to === v.rows.length - 1;

/** Parse a Czech or English decimal ("38", "38,5", "38.5"); NaN when empty or not a number. */
export const parseNum = (t: string) => (t.trim() === "" ? NaN : Number(t.trim().replace(",", ".")));

export function applyRule(s: State, op: Op, value: number, value2?: number): State {
  if (!s.selection || Number.isNaN(value) || (op === "between" && (value2 === undefined || Number.isNaN(value2)))) return s;
  return { ...s, rule: { ...s.selection, op, value, value2 }, applied: true, rulesApplied: s.rulesApplied + 1 };
}
export function applyFill(s: State): State {
  if (!s.selection) return s;
  const keys: string[] = [];
  for (let i = s.selection.from; i <= s.selection.to; i++) keys.push(cellKey(s.selection.col, i));
  return { ...s, manualFill: [...new Set([...s.manualFill, ...keys])], applied: true };
}

export function score(s: State, v: VariantData): TestReport {
  const hi = highlightedRows(s.rule, v);
  const exp = expectedRows(v);
  const highlightedOk = hi.length === exp.length && hi.every((i) => exp.includes(i));
  const rOk = rangeOk(s.rule, v);
  return {
    score: highlightedOk && rOk ? 1 : highlightedOk ? 0.5 : 0,
    details: { rule: s.rule, rangeOk: rOk, highlightedOk, manualFill: s.manualFill.length, rulesApplied: s.rulesApplied },
  };
}

export const OP_CS: Record<Op, string> = { gt: "Větší než…", lt: "Menší než…", between: "Mezi…", eq: "Rovná se…" };
export const OP_SIGN: Record<Op, string> = { gt: ">", lt: "<", between: "mezi", eq: "=" };
export const fmt = (n: number) => String(n).replace(".", ",");

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

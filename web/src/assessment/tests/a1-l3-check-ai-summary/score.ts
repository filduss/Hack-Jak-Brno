import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

/** One table row: a label and two value columns (headers in VariantData.columns). */
export interface TableRow {
  id: string;
  label: string;
  a: string;
  b: string;
}
export interface Sentence {
  id: string;
  text: string;
  wrong: boolean;
  rowId: string; // the table row it talks about
}
export interface VariantData {
  file: string; // spreadsheet file name, window title
  title: string; // table heading
  columns: [string, string, string];
  rows: TableRow[];
  sentences: Sentence[];
}
export interface State {
  marked: string[]; // sentence ids
}
export const initialState = (): State => ({ marked: [] });

export function score(s: State, v: VariantData): TestReport {
  const wrongIds = v.sentences.filter((x) => x.wrong).map((x) => x.id);
  const hits = s.marked.filter((id) => wrongIds.includes(id)).length;
  const fp = s.marked.length - hits;
  return { score: clamp01((hits - 0.5 * fp) / wrongIds.length), details: { marked: s.marked, hits, falsePositives: fp } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

export interface LabRow {
  id: string;
  test: string;
  value: string;
  unit: string;
  range: string;
  flag: "↑" | "↓" | "";
}
export interface Sentence {
  id: string;
  text: string;
  wrong: boolean;
  rowId: string; // the table row it talks about
}
export interface VariantData {
  patient: { name: string; born: string; id: string; ward: string };
  rows: LabRow[];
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

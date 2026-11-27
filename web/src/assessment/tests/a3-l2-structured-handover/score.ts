import type { TestReport } from "../../test-types";

export interface Field {
  id: string;
  label: string;
  hint: string;
}
export interface Snippet {
  id: string;
  text: string;
  field: string;
}
export interface VariantData {
  skin: "clinical" | "admin";
  formTitle: string;
  fields: Field[];
  snippets: Snippet[];
}
export interface State {
  placement: Record<string, string | null>; // snippetId -> fieldId
  changes: number;
}
export const initialState = (v: VariantData): State => ({
  placement: Object.fromEntries(v.snippets.map((s) => [s.id, null])),
  changes: 0,
});

/** Place a snippet on a field; a snippet already there returns to the clipboard. */
export function place(s: State, sid: string, fid: string): State {
  const placement = { ...s.placement };
  for (const [k, f] of Object.entries(placement)) if (f === fid && k !== sid) placement[k] = null;
  placement[sid] = fid;
  return { placement, changes: s.changes + 1 };
}

export function score(s: State, v: VariantData): TestReport {
  const correct = v.snippets.filter((x) => s.placement[x.id] === x.field).length;
  return { score: correct / v.snippets.length, details: { placement: s.placement, correct, skin: v.skin, changes: s.changes } };
}

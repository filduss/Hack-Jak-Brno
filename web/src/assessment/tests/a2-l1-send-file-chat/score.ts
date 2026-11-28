import type { TestReport } from "../../test-types";

export type FileRole = "correct" | "near" | "unrelated";
export interface PickFile {
  id: string;
  name: string;
  kind: "xlsx" | "docx" | "pdf" | "img";
  date: string;
  role: FileRole;
}
export interface VariantData {
  requester: string;
  conversations: string[]; // first = requester
  earlier: string;
  request: string;
  files: PickFile[];
}
export interface State {
  pickerOpen: boolean;
  attached: string[];
  text: string;
  sent: boolean;
  sentAttached: string[];
  sentText: string;
}
export const initialState = (): State => ({ pickerOpen: false, attached: [], text: "", sent: false, sentAttached: [], sentText: "" });

export function score(s: State, v: VariantData): TestReport {
  const role = s.sentAttached[0] ? (v.files.find((f) => f.id === s.sentAttached[0])?.role ?? null) : null;
  const value = !s.sent ? 0 : role === "correct" ? 1 : role === "near" ? 0.3 : role === "unrelated" ? 0.1 : 0;
  return { score: value, details: { sent: s.sent, fileRole: role, hadText: s.sentText.trim().length > 0 } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

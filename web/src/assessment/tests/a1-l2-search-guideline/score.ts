import type { FileKind } from "../../mock-os";
import type { TestReport } from "../../test-types";

// A1-L2: filter a shared file list by type. The "Typ" filter (Vše + two options) is hidden behind a
// "Filtr" button. One try. Clicking into the search field and typing is fine, but the search button
// and the window buttons (minimise, maximise, close) end the try: the task is the filter.
export type Kind = "photo" | "document" | "table";
export interface FileItem {
  id: string;
  name: string;
  kind: Kind;
  date: string;
}
export interface VariantData {
  target: Kind;
  options: [Kind, Kind]; // chip order after "Vše"; the target is one of them
  files: FileItem[];
}
/** Controls that end the try without solving it. */
export type Distractor = "search" | "minimize" | "maximize" | "close";
export interface State {
  picked: Kind | Distractor | null; // the type chip clicked, or a distractor control (one try)
}
export const initialState = (): State => ({ picked: null });

/** Chip labels (plural) and row labels (singular). */
export const KIND_PLURAL: Record<Kind, string> = {
  photo: "Fotky",
  document: "Dokumenty",
  table: "Tabulky",
};
export const KIND_ONE: Record<Kind, string> = {
  photo: "Fotka",
  document: "Dokument",
  table: "Tabulka",
};
export const KIND_BADGE: Record<Kind, FileKind> = {
  photo: "img",
  document: "docx",
  table: "xlsx",
};

export const isKind = (p: State["picked"]): p is Kind =>
  p === "photo" || p === "document" || p === "table";
export const visibleFiles = (v: VariantData, s: State): FileItem[] =>
  isKind(s.picked) ? v.files.filter((f) => f.kind === s.picked) : v.files;

export function score(s: State, v: VariantData): TestReport {
  return {
    score: s.picked === v.target ? 1 : 0,
    details: { picked: s.picked },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

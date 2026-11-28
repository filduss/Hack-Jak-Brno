import type { FileKind } from "../../mock-os";
import type { TestReport } from "../../test-types";

// A1-L2: filter a shared file list by type. One "Typ" filter: Vše + two options, one try.
// The search field above is a distractor: clicking or typing in it ends the try (the task is the filter).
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
export interface State {
  picked: Kind | "search" | null; // the type chip clicked, or the search field (one try)
}
export const initialState = (): State => ({ picked: null });

/** Chip labels (plural) and row labels (singular). */
export const KIND_PLURAL: Record<Kind, string> = { photo: "Fotky", document: "Dokumenty", table: "Tabulky" };
export const KIND_ONE: Record<Kind, string> = { photo: "Fotka", document: "Dokument", table: "Tabulka" };
export const KIND_BADGE: Record<Kind, FileKind> = { photo: "img", document: "docx", table: "xlsx" };

export const visibleFiles = (v: VariantData, s: State): FileItem[] => (s.picked && s.picked !== "search" ? v.files.filter((f) => f.kind === s.picked) : v.files);

export function score(s: State, v: VariantData): TestReport {
  return { score: s.picked === v.target ? 1 : 0, details: { picked: s.picked } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

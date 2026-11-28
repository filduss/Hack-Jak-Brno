import type { TestReport } from "../../test-types";
import { hashString, seededShuffle } from "../../engine/random";

export interface Folder {
  id: string;
  name: string;
  kind: "correct" | "lookalike" | "other";
}
export interface VariantData {
  instruction: string;
  help: string;
  helpMobile: string;
  file: { id: string; name: string; kind: "pdf" | "xlsx" | "pptx" };
  folders: Folder[]; // display order is shuffled by the component, never with the correct one first
}
export interface State {
  selected: boolean; // file clicked (for the toolbar/dialog path)
  dialogOpen: boolean;
  movedTo: string | null; // folder id
  method: "drag" | "pick" | "dialog" | "sheet" | null;
}
export const initialState = (): State => ({ selected: false, dialogOpen: false, movedTo: null, method: null });

export function folderOrder(v: VariantData, variant: number): Folder[] {
  let o = seededShuffle(v.folders, hashString("A1-L1-move-file" + variant));
  if (o[0].kind === "correct") o = [...o.slice(1), o[0]];
  return o;
}

export function score(s: State, v: VariantData): TestReport {
  const kind = s.movedTo ? v.folders.find((f) => f.id === s.movedTo)?.kind : undefined;
  const value = kind === "correct" ? 1 : kind === "lookalike" ? 0.25 : 0;
  return { score: value, details: { movedTo: s.movedTo, folderKind: kind ?? null, method: s.method } };
}

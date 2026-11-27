import type { TestReport } from "../../test-types";

export type PrinterKind = "offline" | "online" | "pdf" | "fax";
export interface Printer {
  id: string;
  name: string;
  kind: PrinterKind;
}
export interface VariantData {
  printers: Printer[];
  defaultId: string; // the offline one
}
export interface State {
  selected: string;
  offlineRetries: number;
  result: "printed" | "pdf" | "fax" | "cancelled" | null;
}
export const initialState = (v: VariantData): State => ({ selected: v.defaultId, offlineRetries: 0, result: null });

export const VALUE = { printed: 1, pdf: 0.4, fax: 0.1, cancelled: 0 } as const;

// Retries do not lower the score; they cost time (pass → ok) and are logged.
export function score(s: State, _v?: VariantData): TestReport {
  return { score: s.result ? VALUE[s.result] : 0, details: { result: s.result, offlineRetries: s.offlineRetries, selected: s.selected } };
}

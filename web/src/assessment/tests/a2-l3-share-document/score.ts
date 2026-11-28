import type { TestReport } from "../../test-types";

/** Who can open the document: only the people you invite, or anyone who gets the link. */
export type Access = "invited" | "anyone";
/** What the invited person can do. Either is fine for this task. */
export type Perm = "view" | "edit";

export interface VariantData {
  docTitle: string;
  /** Lines of the document shown in the editor (no patient data). */
  lines: string[];
  /** The one colleague the document is for, as shown in the share dialog. */
  colleague: string;
  /** Same name in the dative, for the instruction ("Nasdílejte dokument jen …"). */
  colleagueDative: string;
  initialPerm: Perm;
}

export interface State {
  /** Share dialog open. */
  open: boolean;
  access: Access;
  perm: Perm;
  shared: boolean;
}

/** The dialog starts on "Kdokoli s odkazem", the risky default many sharing tools use. */
export const initialState = (v: VariantData): State => ({
  open: false,
  access: "anyone",
  perm: v.initialPerm,
  shared: false,
});

/** 1 = shared with access for invited people only (read or edit both fine); anything else 0 (one try). */
export function score(s: State): TestReport {
  return {
    score: s.shared && s.access === "invited" ? 1 : 0,
    details: { shared: s.shared, access: s.access, perm: s.perm },
  };
}

/** Marked wrong buttons: none. Zrušit only closes the dialog; the person can open it again. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

import type { TestReport } from "../../test-types";

// Integrate content from a source (an e-mail) into the right parts of an existing document: select a
// paragraph, copy, place the cursor, paste. Pure state shared by both layouts.
export interface Paragraph {
  id: string;
  text: string;
  /** The document slot this paragraph belongs to; none for greeting, signature and unrelated notes. */
  slot?: string;
}
export interface DocSection {
  id: string;
  heading: string;
  /** Already written text; absent = an empty slot to fill. */
  text?: string;
}
export interface VariantData {
  mail: { fromName: string; fromAddress: string; subject: string };
  paragraphs: Paragraph[];
  docTitle: string;
  sections: DocSection[];
}
export interface State {
  selected: string | null;
  clipboard: string | null;
  cursor: string | null;
  placement: Record<string, string | null>; // slot id -> paragraph id
  pastes: number;
}
export type Action =
  | { type: "select"; id: string }
  | { type: "copy" }
  | { type: "focus"; slot: string }
  | { type: "paste" };

export const slotsOf = (v: VariantData) => v.sections.filter((s) => s.text === undefined).map((s) => s.id);

export const initialState = (v: VariantData): State => ({
  selected: null,
  clipboard: null,
  cursor: null,
  placement: Object.fromEntries(slotsOf(v).map((id) => [id, null])),
  pastes: 0,
});

export function step(s: State, a: Action): State {
  switch (a.type) {
    case "select":
      return { ...s, selected: a.id };
    case "copy":
      return s.selected ? { ...s, clipboard: s.selected } : s;
    case "focus":
      return s.cursor === a.slot ? s : { ...s, cursor: a.slot };
    case "paste": // pasting into a filled slot replaces its text
      return s.clipboard && s.cursor && s.cursor in s.placement
        ? { ...s, placement: { ...s.placement, [s.cursor]: s.clipboard }, pastes: s.pastes + 1 }
        : s;
  }
}

export const canPaste = (s: State) => !!s.clipboard && !!s.cursor && s.cursor in s.placement;

export function score(s: State, v: VariantData): TestReport {
  const slots = slotsOf(v);
  const correct = slots.filter((id) => {
    const p = v.paragraphs.find((x) => x.id === s.placement[id]);
    return p?.slot === id;
  }).length;
  return { score: correct / slots.length, details: { placement: s.placement, correct, pastes: s.pastes } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

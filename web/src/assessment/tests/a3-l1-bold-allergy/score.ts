import type { TestReport } from "../../test-types";

export interface Token {
  id: string;
  text: string;
  line: number;
}
export interface VariantData {
  docTitle: string;
  lines: string[];
  targetTokenId: string;
  targetWord: string;
  instruction: string;
}
export interface State {
  bold: string[];
  selection: string[];
  saved: boolean;
  method: "button" | "shortcut" | null;
}
export const initialState = (): State => ({ bold: [], selection: [], saved: false, method: null });

/** Split each line on single spaces; id = `${line}-${index}`. Punctuation stays attached to the word. */
export function tokenize(lines: string[]): Token[] {
  return lines.flatMap((l, line) => l.split(" ").map((text, i) => ({ id: `${line}-${i}`, text, line })));
}

export function score(s: State, v: VariantData): TestReport {
  const targetBold = s.bold.includes(v.targetTokenId);
  const extra = s.bold.filter((id) => id !== v.targetTokenId).length;
  let value = 0;
  if (targetBold && extra === 0) value = 1;
  else if (targetBold && extra <= 3) value = 0.6;
  else if (targetBold) value = 0.4;
  else if (extra > 0) value = 0.1;
  return { score: value, details: { boldIds: s.bold, targetBold, extra, method: s.method, saved: s.saved } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {
  italic: "Místo tučného písma jste zvolili kurzívu.",
  underline: "Místo tučného písma jste zvolili podtržení.",
} as const satisfies Record<string, string>;
export type WrongAction = keyof typeof WRONG_ACTIONS;

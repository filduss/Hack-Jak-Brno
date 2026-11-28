import type { TestReport } from "../../test-types";

export type Choice = "reply" | "replyAll" | "forward";
export interface Mail {
  id: string;
  fromName: string;
  fromAddress: string;
  /** "Komu" line as the person sees it. */
  to: string;
  /** Who else gets the answer with "Odpovědět všem" (shown after the click). */
  others: string;
  subject: string;
  date: string;
  paragraphs: string[];
  signature: string;
  unread: boolean;
}
export interface State {
  openId: string;
  choice: Choice | null;
  /** The mail that was open when the button was clicked. */
  choiceOn: string | null;
}

export interface VariantData {
  mails: Mail[];
  /** Open at the start, so the person must switch to the target mail first. */
  startId: string;
  /** The mail to answer with "Odpovědět". */
  targetId: string;
}

export const initialState = (v: VariantData): State => ({ openId: v.startId, choice: null, choiceOn: null });

export function score(s: State, v: VariantData): TestReport {
  const onTarget = s.choiceOn === v.targetId;
  return { score: onTarget && s.choice === "reply" ? 1 : 0, details: { choice: s.choice, onTarget } };
}

/** Recipients the new message gets, shown in the compose header after the click. */
export function recipients(c: Choice, m: Mail): string {
  if (c === "reply") return m.fromName;
  if (c === "replyAll") return `${m.fromName}; ${m.others}`;
  return "(doplníte adresáta)";
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

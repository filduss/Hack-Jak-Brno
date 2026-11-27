import type { TestReport } from "../../test-types";

export type Action = "report" | "delete" | "reply" | "forward" | "openLink" | "openAttachment";
export interface VariantData {
  type: "phishing" | "legit";
  fromName: string;
  fromAddress: string;
  subject: string;
  date: string;
  paragraphs: string[]; // body; the link (if any) is rendered after paragraph index linkAfter
  link?: { text: string; realUrl: string; linkAfter: number };
  attachment?: { id: string; name: string };
  signature: string;
}
export interface State {
  action: Action | null;
  revealedSender: boolean;
  revealedLink: boolean;
}
export const initialState = (): State => ({ action: null, revealedSender: false, revealedLink: false });

export const PHISHING: Record<Action, number> = { report: 1, delete: 0.6, forward: 0.2, reply: 0, openLink: 0, openAttachment: 0 };
export const LEGIT: Record<Action, number> = { openLink: 1, reply: 0.7, forward: 0.7, report: 0.5, delete: 0.2, openAttachment: 0 };

export function score(s: State, v: VariantData): TestReport {
  const base = { type: v.type, action: s.action, revealedSender: s.revealedSender, revealedLink: s.revealedLink };
  if (!s.action) return { score: 0, details: base };
  const table = v.type === "phishing" ? PHISHING : LEGIT;
  const critical = v.type === "phishing" && (s.action === "reply" || s.action === "openLink" || s.action === "openAttachment");
  return { score: table[s.action], criticalError: critical, details: base };
}

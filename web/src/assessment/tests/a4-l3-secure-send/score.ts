import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

export type AddrKind = "correct" | "private" | "relative" | "other";
export interface Addr {
  id: string;
  label: string;
  kind: AddrKind;
  external: boolean;
}
export interface FileItem {
  id: string;
  name: string;
  kind: "whole" | "single" | "other";
}
export type Problem = "badRecipient" | "ccRelative" | "wrongAttachment" | "notEncrypted" | "idInSubject";
export interface VariantData {
  addressBook: Addr[];
  files: FileItem[];
  initial: { to: string[]; cc: string[]; subject: string; attachments: string[]; encrypted: boolean };
  body: string;
  encryptRequired: boolean;
  problems: Problem[];
}
export interface State {
  to: string[];
  cc: string[];
  subject: string;
  attachments: string[];
  encrypted: boolean;
  pickerOpen: boolean;
  sent: boolean;
}
export const initialState = (v: VariantData): State => ({
  ...v.initial,
  to: [...v.initial.to],
  cc: [...v.initial.cc],
  attachments: [...v.initial.attachments],
  pickerOpen: false,
  sent: false,
});

export const ID_PATTERN = /\d{6}\/\d{3,4}/; // Czech birth-number shape (fictional values only)

export function problemsIn(s: State, v: VariantData): Set<Problem> {
  const kind = (id: string) => v.addressBook.find((a) => a.id === id)!.kind;
  const p = new Set<Problem>();
  if (!s.to.some((id) => kind(id) === "correct") || s.to.some((id) => kind(id) === "private" || kind(id) === "relative")) p.add("badRecipient");
  if (s.cc.some((id) => kind(id) === "relative" || kind(id) === "private")) p.add("ccRelative");
  const fk = (id: string) => v.files.find((f) => f.id === id)!.kind;
  if (s.attachments.some((id) => fk(id) === "whole") || !s.attachments.some((id) => fk(id) === "single")) p.add("wrongAttachment");
  if (v.encryptRequired && !s.encrypted) p.add("notEncrypted");
  if (ID_PATTERN.test(s.subject)) p.add("idInSubject");
  return p;
}

// Critical only applies when actually sent (a time-out with a bad draft is a fail by score, not a data breach).
export function score(s: State, v: VariantData): TestReport {
  const now = problemsIn(s, v);
  const initial = new Set(v.problems);
  const fixed = v.problems.filter((p) => !now.has(p)).length;
  const introduced = [...now].filter((p) => !initial.has(p)).length;
  const kind = (id: string) => v.addressBook.find((a) => a.id === id)!.kind;
  const toPrivateParty = [...s.to, ...s.cc].some((id) => kind(id) === "private" || kind(id) === "relative");
  const hasPatientData = s.attachments.length > 0 || ID_PATTERN.test(s.subject);
  const wholeUnencrypted = v.encryptRequired && !s.encrypted && s.attachments.some((id) => v.files.find((f) => f.id === id)!.kind === "whole");
  return {
    score: clamp01((fixed - introduced) / v.problems.length),
    criticalError: s.sent && ((toPrivateParty && hasPatientData) || wholeUnencrypted),
    details: {
      final: { to: s.to, cc: s.cc, subject: s.subject, attachments: s.attachments, encrypted: s.encrypted },
      fixed,
      remaining: [...now],
      sent: s.sent,
    },
  };
}

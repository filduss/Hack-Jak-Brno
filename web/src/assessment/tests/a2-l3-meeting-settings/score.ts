import type { TestReport } from "../../test-types";

export type LinkAccess = "anyone" | "invited";
export type AiNotes = "off" | "on" | "consent";
export interface Participant {
  id: string;
  label: string;
  external: boolean;
  mustRemove: boolean;
}
export interface VariantData {
  title: string;
  participants: Participant[];
  initial: { link: LinkAccess; recording: boolean; ai: AiNotes; lobby: boolean };
}
export interface State {
  link: LinkAccess;
  recording: boolean;
  ai: AiNotes;
  lobby: boolean;
  participants: string[];
  saved: boolean;
  cancelled: boolean;
}
export const initialState = (v: VariantData): State => ({
  ...v.initial,
  participants: v.participants.map((p) => p.id),
  saved: false,
  cancelled: false,
});

/** Keyed items: link, ai, each mustRemove participant, each colleague who was removed although they belong
 *  to the meeting (a bad solution since 2026-11-28), and recording only if it was initially on or turned on. */
export function keyedItems(s: State, v: VariantData): { key: string; safe: boolean }[] {
  const items = [
    { key: "link", safe: s.link === "invited" },
    { key: "ai", safe: s.ai !== "on" },
    ...v.participants.filter((p) => p.mustRemove).map((p) => ({ key: "remove-" + p.id, safe: !s.participants.includes(p.id) })),
    ...removedColleagues(s, v).map((p) => ({ key: "keep-" + p.id, safe: false })),
  ];
  if (v.initial.recording || s.recording) items.push({ key: "recording", safe: !s.recording });
  return items;
}

/** Participants who belong to the meeting but were removed anyway. */
export function removedColleagues(s: State, v: VariantData): Participant[] {
  return v.participants.filter((p) => !p.mustRemove && !s.participants.includes(p.id));
}

export function score(s: State, v: VariantData): TestReport {
  if (s.cancelled) return { score: 0, details: { cancelled: true } };
  const items = keyedItems(s, v);
  const safe = items.filter((i) => i.safe).length;
  return {
    score: safe / items.length,
    details: { final: { link: s.link, recording: s.recording, ai: s.ai, participants: s.participants }, safe, keyed: items.length },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {
  cancel: "Místo uložení jste úpravu schůzky zrušili.",
} as const satisfies Record<string, string>;
export type WrongAction = keyof typeof WRONG_ACTIONS;

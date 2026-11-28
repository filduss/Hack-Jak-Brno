// Validation for the questionnaire after the test. Pure, so it is tested without a database.
// Everything is optional: anything unexpected becomes null rather than an error.

export const CHANGE_FEELINGS = ["looking_forward", "calm", "some_worries", "big_worries", "unsure"] as const;
export type ChangeFeeling = (typeof CHANGE_FEELINGS)[number];

export const COMMENT_MAX_LENGTH = 1000;
export const NAME_MAX_LENGTH = 80;

export type FollowupInput = {
  changeFeeling?: string | null;
  rating?: number | null;
  comment?: string | null;
  mentorName?: string | null;
  /** The separate, unticked "I agree to store my name" box on the mentor screen. */
  mentorConsent?: boolean | null;
};

export type ParsedFollowup = {
  changeFeeling: ChangeFeeling | null;
  rating: number | null;
  comment: string | null;
  mentorName: string | null;
  mentorConsent: boolean;
};

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const t = value.replace(/\s+/g, " ").trim().slice(0, max).trim();
  return t.length > 0 ? t : null;
}

function multiline(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const t = value.replace(/\r\n?/g, "\n").trim().slice(0, max).trim();
  return t.length > 0 ? t : null;
}

export function parseFollowupInput(raw: unknown): ParsedFollowup {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const rating = typeof r.rating === "number" && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5 ? r.rating : null;
  const feeling = CHANGE_FEELINGS.find((f) => f === r.changeFeeling) ?? null;
  return {
    changeFeeling: feeling,
    rating,
    comment: multiline(r.comment, COMMENT_MAX_LENGTH),
    mentorName: text(r.mentorName, NAME_MAX_LENGTH),
    mentorConsent: r.mentorConsent === true, // only an explicit true counts as consent
  };
}

/** True when the person answered at least one stored question (a skipped questionnaire stores nothing). */
export function hasFeedback(p: ParsedFollowup): boolean {
  return p.changeFeeling !== null || p.rating !== null || p.comment !== null;
}

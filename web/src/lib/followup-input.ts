// Validation for the questionnaire after the test. Pure, so it is tested without a database.
// Everything is optional: anything unexpected becomes null rather than an error.

export const CHANGE_FEELINGS = ["looking_forward", "calm", "some_worries", "big_worries", "unsure"] as const;
export type ChangeFeeling = (typeof CHANGE_FEELINGS)[number];

export const COMMENT_MAX_LENGTH = 1000;
export const NAME_MAX_LENGTH = 80;
export const CONTACT_MAX_LENGTH = 120;

export type FollowupInput = {
  changeFeeling?: string | null;
  rating?: number | null;
  comment?: string | null;
  mentorName?: string | null;
  /** Optional e-mail or phone the mentor volunteer typed, so the project team can reach them. */
  mentorContact?: string | null;
  /** The separate, unticked "I agree to store my name" box on the mentor screen. */
  mentorConsent?: boolean | null;
};

export type ParsedFollowup = {
  changeFeeling: ChangeFeeling | null;
  rating: number | null;
  comment: string | null;
  mentorName: string | null;
  mentorContact: string | null;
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

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9 ()/+-]+$/;

/** An e-mail address or a phone number (9 to 15 digits; spaces, brackets, dashes and one + allowed). */
export function isValidContact(value: string): boolean {
  const v = value.trim();
  if (EMAIL.test(v)) return true;
  if (!PHONE.test(v) || (v.match(/\+/g) ?? []).length > 1) return false;
  const digits = v.replace(/\D/g, "").length;
  return digits >= 9 && digits <= 15;
}

/** Normalised contact, or null when empty or not an e-mail / phone (we never store free text here). */
function contact(value: unknown): string | null {
  const t = text(value, CONTACT_MAX_LENGTH);
  return t && isValidContact(t) ? t : null;
}

export function parseFollowupInput(raw: unknown): ParsedFollowup {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const rating =
    typeof r.rating === "number" && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5 ? r.rating : null;
  const feeling = CHANGE_FEELINGS.find((f) => f === r.changeFeeling) ?? null;
  return {
    changeFeeling: feeling,
    rating,
    comment: multiline(r.comment, COMMENT_MAX_LENGTH),
    mentorName: text(r.mentorName, NAME_MAX_LENGTH),
    mentorContact: contact(r.mentorContact),
    mentorConsent: r.mentorConsent === true, // only an explicit true counts as consent
  };
}

/** True when the person answered at least one stored question (a skipped questionnaire stores nothing). */
export function hasFeedback(p: ParsedFollowup): boolean {
  return p.changeFeeling !== null || p.rating !== null || p.comment !== null;
}

/**
 * Name and e-mail from the person's Microsoft work account (mentor sign-in), cleaned the same way as typed input.
 * The e-mail is lower-cased so a second sign-in in the same round updates the row instead of adding one.
 * Null when there is no usable name.
 */
export function mentorFromAccount(name: unknown, email: unknown): { name: string; contact: string | null } | null {
  const n = text(name, NAME_MAX_LENGTH);
  if (!n) return null;
  const e = text(email, CONTACT_MAX_LENGTH)?.toLowerCase() ?? null;
  return { name: n, contact: e && EMAIL.test(e) ? e : null };
}

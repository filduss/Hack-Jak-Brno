// Tunable thresholds. Agree changes with the team and the hospital; keep them here, not inline.

/** Level 0 gate: seconds to finish the drag task before it counts as not passed (P5). */
export const LEVEL0_TIME_LIMIT_S = 20;

/** Admin aggregates: hide any group smaller than this (P9, GDPR re-identification risk). */
export const MIN_GROUP_SIZE = 5;

/** Generated round codes: no 0/O, 1/I/L, 2/Z, 5/S, 8/B, so they can be read aloud and typed safely. */
export const CODE_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
export const CODE_LENGTH = 6;
/** Codes the admin types themselves (after normalising): long enough not to be hit by accident. */
export const CODE_MIN_LENGTH = 4;
export const CODE_MAX_LENGTH = 20;

/** Round dates are calendar days in the hospital's time zone; a round runs its whole last day. */
export const TIME_ZONE = "Europe/Prague";
/** New round form: suggested length (start today, end after this many days). */
export const ROUND_DEFAULT_DAYS = 14;
/** Overview charts show at most this many ended rounds; the table below them shows all. */
export const TREND_MAX_ROUNDS = 6;

/**
 * Support contacts shown after the test (questionnaire SPIS screen, result screen). Links and
 * phone numbers only: nothing about whether someone uses them is stored.
 * Sources checked 2026-11-28 (decision note docs/notes/2026-11-28-1330-honza-mentor-contact-and-support-contacts.md):
 * - FN Brno switchboard: footer of https://www.fnbrno.cz/
 * - SPIS anonymous peer-support line: https://mzd.gov.cz/zapojeni-spis-do-pomoci-obcanum-ukrajinske-narodnosti
 *   (page last updated 2022; still to be confirmed as current).
 * TODO(FN Brno): the hospital's own SPIS peer team (name, phone, e-mail) and a staff-support page.
 */
export const SUPPORT = {
  /** FN Brno staff-care department page, the nearest official FN Brno page on staff support. */
  fnBrnoUrl: "https://www.fnbrno.cz/oddeleni-vzdelavani-a-pece-o-zamestnance/t1802",
  fnBrnoPhone: { label: "532 23 1111", tel: "+420532231111" },
  spisPeerLine: { label: "530 331 122", tel: "+420530331122" },
} as const;

// Round evaluation "Na co se zaměřit" (src/lib/focus.ts). Shares are of people at Začínáte / Základní.
/** An area is a main priority from this share up. */
export const FOCUS_HIGH_PCT = 40;
/** An area is recommended for support from this share up; below it, it is a strength. */
export const FOCUS_MEDIUM_PCT = 20;
/** A change against the previous round this big (percentage points) is called out. */
export const FOCUS_TREND_DELTA = 10;
/** A workplace is named for an area when its share is this many points above the hospital's (or at least HIGH). */
export const FOCUS_WORKPLACE_GAP = 10;

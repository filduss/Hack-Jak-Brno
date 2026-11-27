// Tunable thresholds. Agree changes with the team and the hospital; keep them here, not inline.

/** Level 0 gate: seconds to finish the drag task before it counts as not passed (P5). */
export const LEVEL0_TIME_LIMIT_S = 20;

/** Hard cap for one assessment attempt; the runner finishes it automatically after this. */
export const ASSESSMENT_MAX_MINUTES = 10;

/** Admin aggregates: hide any group smaller than this (P9, GDPR re-identification risk). */
export const MIN_GROUP_SIZE = 5;

/** Access codes: no 0/O, 1/I/L, 2/Z, 5/S, 8/B, so they can be read aloud and typed safely. */
export const CODE_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
export const CODE_LENGTH = 6;

// All thresholds of the assessment engine (plans/round-tests/01-engine.md).
export const FRAME_WIDTH = 960;
export const FRAME_HEIGHT = 600;
/** How long a finished task (Stage 1 Step or test) stays on screen, locked, before the next. */
export const RESULT_PAUSE_MS = 1200;

// Questionnaire after the test (src/assessment/followup.ts): which follow-up questions someone gets.
/** "support" band: at least this share of the measured areas is Začínáte or Základní. */
export const FOLLOWUP_SUPPORT_MIN_SHARE = 0.5;
/** "share" band: every measured area is at least Středně pokročilá and this many are Pokročilá or higher. */
export const FOLLOWUP_SHARE_MIN_ADVANCED = 2;

// ── Round-based test system (plans/round-tests/01-engine.md) ─────────────────────────────
// Hidden points per test. Tune after hand testing; nothing else may hard-code these numbers.
export const START_POINTS = 100;
/** No points are lost during the first GRACE_MS of a test. */
export const GRACE_MS = 5_000;
/** Points lost per full second after the grace period. */
export const POINTS_PER_SECOND = 3;
/** Points lost once when the person opens the help. Help never ends a test by itself. */
export const HELP_COST = 30;
/** A solved test with at least this many points is passed; anything else is failed. */
export const PASS_POINTS = 40;
/** A test counts as solved when its reported score reaches this (1 = fully correct). */
export const SOLVED_SCORE = 1;
/** Hard end of a test: the moment the time decay alone empties the points (39 s with the defaults). */
export const TIME_LIMIT_MS = GRACE_MS + Math.ceil(START_POINTS / POINTS_PER_SECOND) * 1000;
/** Most tests a run can have: 5 areas × 4 levels. */
export const MAX_TESTS = 20;
/** Reset-mode retry: how long the test stays locked after a wrong try before it starts over. */
export const RETRY_PAUSE_MS = 900;
/** Viewport at or below this width (or a landscape phone) gets the mobile layout. */
export const MOBILE_MAX_WIDTH_PX = 767;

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

// ── Round-based test system (plans/round-tests/; grading changed 2026-11-28) ─────────────────
// One try per test, no points, no time limit: solved = passed, anything else = not passed.
/** A test counts as solved when its reported score reaches this (1 = fully correct). */
export const SOLVED_SCORE = 1;
/** Most tests a run can have: 5 areas × 4 levels. */
export const MAX_TESTS = 20;
/** Viewport at or below this width (or a landscape phone) gets the mobile layout. */
export const MOBILE_MAX_WIDTH_PX = 767;

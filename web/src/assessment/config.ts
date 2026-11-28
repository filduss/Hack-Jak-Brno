// All thresholds of the task engine (plans/tests/shared/engine.md §2).
export const DEFAULT_PASS_TIME_MS = 20_000;
export const PASS_SCORE = 0.8;
export const OK_SCORE = 0.5;
export const HELP_SCORE_FACTOR = 0.6;
export const START_LEVEL = 2 as const;
export const SLOW_GATE_MS = 20_000;
export const MAX_TESTS_PER_AREA = 3;
export const SOFT_BUDGET_MS = 270_000;
export const TRANSITION_MS = 600;
export const FRAME_WIDTH = 960;
export const FRAME_HEIGHT = 600;
/** How long a finished task (Stage 1 Step or test) stays on screen, locked, before the next. */
export const RESULT_PAUSE_MS = 1200;

// Questionnaire after the test (src/assessment/followup.ts): which follow-up questions someone gets.
/** "support" band: at least this share of the measured areas is Začínáte or Základní. */
export const FOLLOWUP_SUPPORT_MIN_SHARE = 0.5;
/** "share" band: every measured area is at least Středně pokročilá and this many are Pokročilá or higher. */
export const FOLLOWUP_SHARE_MIN_ADVANCED = 2;

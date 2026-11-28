// Shared types for the assessment platform (server flow, results, admin). Pure data, safe anywhere.
// The task engine's own types (tests, TestResult, staircase) are in ./test-types.ts.

export type AreaId = 1 | 2 | 3 | 4 | 5;

/** DigComp proficiency level of a test (engine level 1–4). */
export type TaskLevel = "basic" | "intermediate" | "advanced" | "highly_advanced";

/** Level an employee reaches in one area. */
export type AreaLevel = "below_basic" | TaskLevel;

/** A stored answer, as the scoring needs it. `seq` orders answers inside an attempt. */
export type ScoredAnswer = {
  seq?: number;
  area: number;
  level: string;
  outcome: string;
};

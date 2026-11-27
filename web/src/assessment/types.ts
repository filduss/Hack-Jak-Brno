// Shared types for the assessment platform. Pure data, safe to import anywhere.
// Task design rules: .claude/agents/assessment-designer.md (task spec format, P1–P13).

export type AreaId = 1 | 2 | 3 | 4 | 5;

/** Level a task targets. Highly advanced is not measured (assessment-designer P6). */
export type TaskLevel = "basic" | "intermediate" | "advanced";

/** Level an employee reaches in one area. */
export type AreaLevel = "below_basic" | TaskLevel;

export type Outcome = "correct" | "partially_correct" | "wrong" | "timeout" | "skipped";

export type Mechanic =
  "placeholder" | "drag-drop" | "click-hotspot" | "order" | "choose" | "toggle-setting" | "type" | "spot-error";

/** Metadata of one task. Serializable: the server validates answers against it. */
export type TaskSpec = {
  id: string;
  area: AreaId;
  competence: string; // primary DigComp competence, e.g. "4.2"
  level: TaskLevel;
  mechanic: Mechanic;
  timeBudgetS: number;
  promptCs: string; // one-line instruction shown to the employee
};

/** What a task component reports back to the runner. */
export type TaskResult = {
  outcome: Outcome;
  durationMs: number;
};

/** Props every task component receives. */
export type TaskComponentProps = {
  spec: TaskSpec;
  onComplete: (result: TaskResult) => void;
};

/** A stored answer, as the scoring needs it. */
export type ScoredAnswer = {
  area: number;
  level: string;
  outcome: string;
};

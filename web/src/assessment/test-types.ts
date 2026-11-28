// Types of the task-based assessment engine (plans/round-tests/README.md, 02-shell.md; one-try grading 2026-11-28).
// NOTE: `types.ts` next to this file belongs to the server-side platform flow; its `Outcome` / `AreaId`
// differ, so the client task engine keeps its own types here.
import type { ComponentType } from "react";
import type { EndReason } from "./engine/outcome";

export type AreaId = 1 | 2 | 3 | 4 | 5;
export type Level = 1 | 2 | 3 | 4; // DigComp Basic..Highly advanced
// Position group, see src/lib/roles.ts: lékařské / nelékařské / administrativní pozice.
export type Role = "medical" | "nonmedical" | "administrative";
export type Outcome = "pass" | "ok" | "fail";
export type Ksa = "knowledge" | "skill" | "attitude";
export type Layout = "desktop" | "mobile";

export interface CompetenceRef {
  id: string; // DigComp competence id, e.g. "4.2"; "0" for the Level 0 gate
  refs?: string[]; // e.g. ["CS4.2.14", "LO4.2.15"]
}

export interface TestComponentProps {
  variant: number;
  role: Role;
  report: (r: TestReport) => void;
  /** Submit the current answer: the shell judges the last report (solved / wrong / critical). One try. */
  complete: () => void;
  /** A wrong button (a key of the test's wrongActions) was used: the test ends at once, silently. */
  fail: (action: string) => void;
  disabled: boolean;
  layout: Layout;
}

/** Phone version of a test: same variants, state and score.ts; texts only where the wording differs. */
export interface MobileSpec {
  component: ComponentType<TestComponentProps>;
  instruction?: (variant: number, role: Role) => string;
  hint?: (variant: number, role: Role) => string;
}

export interface TestDefinition {
  id: string;
  area: AreaId | 0;
  level: Level | 0;
  competences: CompetenceRef[];
  ksa: Ksa[];
  aiLabel: "explicit" | "implicit" | "none";
  title: string;
  /** The assignment: one clear action, shown as the "Úkol" title. */
  instruction: (variant: number, role: Role) => string;
  /** Optional second line under the title (context, "then click Hotovo"). */
  hint?: (variant: number, role: Role) => string;
  completion: "auto" | "button";
  /** The marked wrong buttons of this test (score.ts WRONG_ACTIONS): id → one calm past-tense Czech
   *  sentence for the results ("Zvolili jste Smazat."). The component calls fail(id) for them.
   *  Wrong *answers* (a wrong folder, Uložit in a wrong state) are judged by score.ts instead. */
  wrongActions: Readonly<Record<string, string>>;
  variantCount: number;
  component: ComponentType<TestComponentProps>;
  /** Required for every area test (A*-L*), checked by a unit test once all mobile versions are built. */
  mobile?: MobileSpec;
}

export interface TestReport {
  score: number;
  criticalError?: boolean;
  details: Record<string, unknown>;
}

export interface TestResult {
  testId: string;
  area: AreaId | 0;
  level: Level | 0;
  competences: CompetenceRef[];
  variant: number;
  role: Role;
  layout: Layout;
  rawScore: number; // what the test reported (clamped 0..1)
  endReason: EndReason; // "solved" | "wrong" | "critical" | "skipped"
  wrongAction: string | null; // key of the test's wrongActions when a wrong button ended it
  criticalError: boolean;
  outcome: Outcome;
  durationMs: number; // active ms (clock); decides nothing, kept for task tuning
  skipped: boolean; // "Další úkol": not done
  interactionCount: number;
  startedAt: string; // ISO
  details: Record<string, unknown>;
}

export interface AreaEstimate {
  area: AreaId;
  level: 0 | Level;
  scale8: number; // 0..8
  confidence: "normal" | "low";
  testsTaken: number;
}

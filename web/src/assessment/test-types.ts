// Types of the task-based assessment engine (plans/tests/shared/engine.md §1).
// NOTE: `types.ts` next to this file belongs to the older server-side platform flow
// (placeholder tasks); its `Outcome` / `AreaId` differ, so these live in their own file.
import type { ComponentType } from "react";

export type AreaId = 1 | 2 | 3 | 4 | 5;
export type Level = 1 | 2 | 3 | 4; // DigComp Basic..Highly advanced
// Position group, see src/lib/roles.ts: lékařské / nelékařské / administrativní pozice.
export type Role = "medical" | "nonmedical" | "administrative";
export type Outcome = "pass" | "ok" | "fail";
export type Ksa = "knowledge" | "skill" | "attitude";

export interface CompetenceRef {
  id: string; // DigComp competence id, e.g. "4.2"; "0" for the Level 0 gate
  refs?: string[]; // e.g. ["CS4.2.14", "LO4.2.15"]
}

export interface TestComponentProps {
  variant: number;
  role: Role;
  report: (r: TestReport) => void;
  complete: () => void;
  disabled: boolean;
  helpActive: boolean;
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
  /** Calm, practical how-to, shown when the person opens the help (offered after helpAfterMs). Never says something is wrong. */
  help: (variant: number, role: Role) => string;
  /** Ms without success before the always-visible "Nápověda" button expands. Help counts as used only once opened. No time limit. */
  helpAfterMs: number;
  passTimeMs?: number;
  completion: "auto" | "button";
  variantCount: number;
  component: ComponentType<TestComponentProps>;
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
  rawScore: number; // what the test reported (clamped 0..1)
  score: number; // effective score after the help penalty
  criticalError: boolean;
  outcome: Outcome;
  durationMs: number;
  skipped: boolean; // "Přeskočit krok": not done
  helpUsed: boolean;
  helpAtMs: number | null; // ms since test start when the person opened the help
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

export interface AssessmentSummary {
  areas: AreaEstimate[];
  basicDigitalSkills: boolean; // every area level ≥ 1
  results: TestResult[];
  gate: { shown: boolean; passed: boolean | null; helpUsed: boolean; durationMs: number | null };
}

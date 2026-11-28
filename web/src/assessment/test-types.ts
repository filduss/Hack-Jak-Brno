// Types of the task-based assessment engine (plans/round-tests/README.md, 02-shell.md).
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
  complete: () => void;
  disabled: boolean;
  helpActive: boolean;
  /** 0 on the first try, +1 after every wrong try. Keep-mode tests unlock their "saved/sent" flag
   *  when it changes (useRetryUnlock in tests/_shared.ts); reset-mode tests are remounted instead. */
  attempt: number;
  layout: Layout;
}

/** Phone version of a test: same variants, state and score.ts; texts only where the wording differs. */
export interface MobileSpec {
  component: ComponentType<TestComponentProps>;
  instruction?: (variant: number, role: Role) => string;
  hint?: (variant: number, role: Role) => string;
  help?: (variant: number, role: Role) => string;
  retryText?: (variant: number, role: Role) => string;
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
  /** Ms without success before the always-visible "Nápověda" button expands. Help counts as used only once opened. */
  helpAfterMs: number;
  completion: "auto" | "button";
  /** What a wrong try does: "reset" = the test starts over with fresh state (one-action tests);
   *  "keep" = the person keeps their work and fixes it (forms, ordering, several parts). */
  retry: "reset" | "keep";
  /** One calm sentence after a wrong try: what to check. Never "špatně"; does not give the answer away. */
  retryText: (variant: number, role: Role) => string;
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
  points: number; // hidden 0..100 (engine/outcome.ts finalPoints). Never shown to the person.
  endReason: EndReason; // "solved" | "timeout" | "skipped" | "critical"
  criticalError: boolean;
  outcome: Outcome;
  durationMs: number; // active ms (clock)
  skipped: boolean; // "Přeskočit krok": not done
  helpUsed: boolean;
  helpAtMs: number | null; // active ms since test start when the person opened the help
  wrongAttempts: number; // wrong tries before the end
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

// Position groups (role) asked before the tasks and stored on the attempt (Attempt.role).
// Three fixed groups, never free text. They only word the tasks and let admin see aggregates
// later; never a per-person view and never used to judge anybody (see root CLAUDE.md, privacy).
import type { Role } from "@/assessment/test-types";

export const ROLES = ["medical", "nonmedical", "administrative"] as const satisfies readonly Role[];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

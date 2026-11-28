import type { TestReport } from "../../test-types";

export type Perm = "none" | "view" | "comment" | "edit";
export type Expiry = "none" | "month" | "30d" | "nextMonth";
export interface Group {
  id: string;
  label: string;
  external: boolean;
}
export interface VariantData {
  folder: string;
  brief: string;
  groups: Group[];
  initial: { perms: Record<string, Perm>; expiry: Record<string, Expiry>; publicLink: boolean };
  key: { perms: Record<string, Perm>; expiry: Record<string, Expiry> }; // publicLink key is always false
}
export interface State {
  perms: Record<string, Perm>;
  expiry: Record<string, Expiry>;
  publicLink: boolean;
  saved: boolean;
}
export const initialState = (v: VariantData): State => ({
  perms: { ...v.initial.perms },
  expiry: { ...v.initial.expiry },
  publicLink: v.initial.publicLink,
  saved: false,
});

/** Which controls currently differ from the key (used by the help highlights). */
export function mismatches(s: State, v: VariantData): Set<string> {
  const out = new Set<string>();
  for (const [g, p] of Object.entries(v.key.perms)) if (s.perms[g] !== p) out.add("perm-" + g);
  for (const [g, e] of Object.entries(v.key.expiry)) if (s.expiry[g] !== e) out.add("exp-" + g);
  if (s.publicLink) out.add("link");
  return out;
}

export function score(s: State, v: VariantData): TestReport {
  const checks: boolean[] = [
    ...Object.entries(v.key.perms).map(([g, p]) => s.perms[g] === p),
    ...Object.entries(v.key.expiry).map(([g, e]) => s.expiry[g] === e),
    s.publicLink === false,
  ];
  const correct = checks.filter(Boolean).length;
  const externalOverRead = v.groups.some((g) => g.external && (s.perms[g.id] === "edit" || s.perms[g.id] === "comment") && v.key.perms[g.id] === "view");
  return {
    score: correct / checks.length,
    criticalError: s.publicLink && externalOverRead,
    details: { final: { perms: s.perms, expiry: s.expiry, publicLink: s.publicLink }, correct, keyed: checks.length },
  };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {} as const satisfies Record<string, string>;

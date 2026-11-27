import type { TestReport } from "../../test-types";

export interface Tool {
  id: string;
  icon: string;
  label: string;
}
export interface Profile {
  id: string;
  initials: string;
  name: string;
  need: string;
  correct: string[];
  wrong: string[];
}
export interface VariantData {
  profiles: Profile[];
  tools: Tool[];
  help: string;
}
export interface State {
  assigned: Record<string, string[]>; // profileId -> tool ids (max 2, oldest dropped first)
}
export const initialState = (v: VariantData): State => ({ assigned: Object.fromEntries(v.profiles.map((p) => [p.id, []])) });

export const MAX_TOOLS = 2;

/** Assign a tool to a profile (copy: the palette keeps it). A third tool drops the oldest. */
export function assign(s: State, pid: string, tid: string): State {
  const cur = s.assigned[pid] ?? [];
  if (cur.includes(tid)) return s;
  const next = [...cur, tid].slice(-MAX_TOOLS);
  return { assigned: { ...s.assigned, [pid]: next } };
}
export function unassign(s: State, pid: string, tid: string): State {
  return { assigned: { ...s.assigned, [pid]: (s.assigned[pid] ?? []).filter((t) => t !== tid) } };
}

export function score(s: State, v: VariantData): TestReport {
  const per: number[] = v.profiles.map((p) => {
    const a = s.assigned[p.id] ?? [];
    const good = a.some((t) => p.correct.includes(t));
    const bad = a.some((t) => p.wrong.includes(t));
    return good && !bad ? 1 : good && bad ? 0.5 : 0;
  });
  return { score: per.reduce((x, y) => x + y, 0) / v.profiles.length, details: { assigned: s.assigned, perProfile: per } };
}

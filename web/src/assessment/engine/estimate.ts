import type { AreaEstimate, AreaId, AssessmentSummary, Level, Outcome } from "../test-types";

export interface StepResult {
  level: Level;
  outcome: Outcome;
}

type LevelStatus = "pass" | "ok" | "fail";

/** Status per level: pass = only passes; ok = only ok, or a mix of solved and failed; fail = only fails. */
function statusByLevel(history: StepResult[]): Map<Level, { status: LevelStatus; mixed: boolean }> {
  const m = new Map<Level, { status: LevelStatus; mixed: boolean }>();
  for (const lvl of [1, 2, 3, 4] as Level[]) {
    const here = history.filter((h) => h.level === lvl);
    if (here.length === 0) continue;
    const solved = here.filter((h) => h.outcome !== "fail");
    const failed = here.some((h) => h.outcome === "fail");
    if (solved.length === 0) m.set(lvl, { status: "fail", mixed: false });
    else if (failed) m.set(lvl, { status: "ok", mixed: true });
    else if (solved.some((h) => h.outcome === "ok")) m.set(lvl, { status: "ok", mixed: false });
    else m.set(lvl, { status: "pass", mixed: false });
  }
  return m;
}

export function estimateArea(area: AreaId, history: StepResult[], budgetCut = false): AreaEstimate {
  const st = statusByLevel(history);
  const failedLevels = [...st].filter(([, s]) => s.status === "fail").map(([l]) => l);
  const lowestFail = failedLevels.length ? Math.min(...failedLevels) : Infinity;
  const solvedLevels = [...st].filter(([, s]) => s.status !== "fail").map(([l]) => l);
  const usable = solvedLevels.filter((l) => l < lowestFail);
  const level = (usable.length ? Math.max(...usable) : 0) as 0 | Level;
  const scale8 = level === 0 ? 0 : st.get(level)!.status === "pass" ? 2 * level : 2 * level - 1;
  const contradictory = solvedLevels.some((l) => l > lowestFail) || [...st.values()].some((s) => s.mixed);
  const confidence = history.length <= 1 || contradictory || budgetCut ? "low" : "normal";
  return { area, level, scale8, confidence, testsTaken: history.length };
}

export function summarise(
  areas: AreaEstimate[],
  rest: Omit<AssessmentSummary, "areas" | "basicDigitalSkills">,
): AssessmentSummary {
  return { areas, basicDigitalSkills: areas.length === 5 && areas.every((a) => a.level >= 1), ...rest };
}

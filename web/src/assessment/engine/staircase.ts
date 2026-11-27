import type { Level, Outcome } from "../test-types";
import type { StepResult } from "./estimate";

export function nextLevel(level: Level, outcome: Outcome): Level {
  if (outcome === "pass") return Math.min(level + 1, 4) as Level;
  if (outcome === "fail") return Math.max(level - 1, 1) as Level;
  return level;
}

export function shouldStopArea(history: StepResult[], maxTests: number): boolean {
  if (history.length >= maxTests) return true;
  const last = history[history.length - 1];
  if (!last) return false;
  // ceiling
  if (last.level === 4 && last.outcome === "pass") return true;
  // floor
  const failsAt1 = history.filter((h) => h.level === 1 && h.outcome === "fail").length;
  if (failsAt1 >= 2) return true;
  const prev = history[history.length - 2];
  if (prev && prev.level === 2 && prev.outcome === "fail" && last.level === 1 && last.outcome === "fail") return true;
  // bracketed: solved at L and failed at L+1
  for (const a of history) {
    if (a.outcome === "fail") continue;
    if (history.some((b) => b.outcome === "fail" && b.level === a.level + 1)) return true;
  }
  // stable: two ok at the same level
  for (const lvl of [1, 2, 3, 4]) {
    if (history.filter((h) => h.level === lvl && h.outcome === "ok").length >= 2) return true;
  }
  return false;
}

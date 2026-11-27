import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

export type ChartType = "bar" | "line" | "pie";
export interface Settings {
  type: ChartType;
  yMin: "auto" | "zero";
  sort: "chrono" | "value";
  title: string;
  showValues: boolean;
}
export type Problem = "truncatedAxis" | "pieTimeSeries" | "unsortedTime" | "wrongTitle";
export interface VariantData {
  unit: string;
  correctYear: string;
  data: { label: string; value: number }[]; // always chronological
  initial: Settings;
  problems: Problem[];
}
export interface State {
  settings: Settings;
  inserted: boolean;
}
export const initialState = (v: VariantData): State => ({ settings: { ...v.initial }, inserted: false });

export function problemsIn(s: Settings, v: VariantData): Set<Problem> {
  const p = new Set<Problem>();
  if (s.type === "bar" && s.yMin === "auto") p.add("truncatedAxis"); // auto axis on bars is truncated (see MiniChart)
  if (s.type === "pie") p.add("pieTimeSeries");
  if (s.sort === "value") p.add("unsortedTime");
  if (!s.title.includes(v.correctYear)) p.add("wrongTitle");
  return p;
}

export function score(s: State, v: VariantData): TestReport {
  const now = problemsIn(s.settings, v);
  const initial = new Set(v.problems);
  const fixed = v.problems.filter((p) => !now.has(p)).length;
  const introduced = [...now].filter((p) => !initial.has(p)).length;
  return {
    score: clamp01((fixed - introduced) / v.problems.length),
    details: { final: s.settings, fixed, introduced, remaining: [...now] },
  };
}

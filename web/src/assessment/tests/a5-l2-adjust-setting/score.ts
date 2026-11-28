import type { TestReport } from "../../test-types";
import { clamp01 } from "../../engine/random";

export interface Settings {
  zoom: number;
  dark: boolean;
  night: boolean;
  dictation: boolean;
  highContrast: boolean;
  sound: boolean;
  autoBrightness: boolean;
}
export const DEFAULTS: Settings = { zoom: 100, dark: false, night: false, dictation: false, highContrast: false, sound: false, autoBrightness: false };
export type Need = "zoom" | "glare" | "dictation";
export interface VariantData {
  need: Need;
  note: string;
}
export interface State {
  settings: Settings;
  methods: ("menu" | "panel" | "shortcut" | "mobile")[];
}
export const initialState = (): State => ({ settings: { ...DEFAULTS }, methods: [] });

export function score(s: State, v: VariantData): TestReport {
  const x = s.settings;
  let base = 0;
  if (v.need === "zoom") base = x.zoom >= 125 && x.zoom <= 200 ? 1 : x.zoom >= 110 ? 0.5 : 0;
  if (v.need === "glare") base = x.dark || x.night ? 1 : 0;
  if (v.need === "dictation") base = x.dictation ? 1 : 0;
  const related: (keyof Settings)[] = v.need === "zoom" ? ["zoom"] : v.need === "glare" ? ["dark", "night"] : ["dictation"];
  const unrelated = (Object.keys(DEFAULTS) as (keyof Settings)[]).filter((k) => !related.includes(k) && x[k] !== DEFAULTS[k]).length;
  const value = base === 0 ? 0 : clamp01(base - 0.2 * unrelated);
  return { score: value, details: { final: x, methods: s.methods, unrelatedChanges: unrelated } };
}

/** Marked wrong buttons: the component calls fail(id); each one ends the test at once (one try).
 *  id → what the person did, for the detailed results. */
export const WRONG_ACTIONS = {
  print: "Místo úpravy zobrazení jste zvolili Tisk.",
} as const satisfies Record<string, string>;

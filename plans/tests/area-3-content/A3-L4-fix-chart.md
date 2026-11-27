# A3-L4-fix-chart — Fix a misleading chart before it goes to management

| Field | Value |
|---|---|
| ID / folder | `A3-L4-fix-chart` → `web/src/assessment/tests/a3-l4-fix-chart/` |
| Area · level | 3 Content creation · L4 Highly advanced |
| Competences | primary `3.2` (CS3.2.13 "evaluate and apply advanced design and data visualisation techniques"; LO3.2.23); secondary `1.2`, `3.1` |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (on „Vložit do zprávy“) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `MiniChart` (new), `SettingsPanel`, `Select`, `TextInput`, `Toggle`, `Highlight` |
| Effort | M–L (builds `MiniChart`) |

## Why this test
After NIS go-live, wards will report data (falls, waiting times, documentation completeness) to management. A chart that exaggerates or hides a trend leads to wrong decisions. Spotting and fixing a misleading visualisation is an expert-level content skill.

## Screen
`Window` „Čtvrtletní zpráva kvality – graf“. Left (600×420): the chart with its title, and the data table under it (small). Right (300 px): `SettingsPanel` „Nastavení grafu“:
- Typ grafu: Sloupcový / Spojnicový / Koláčový (`type`)
- Osa Y začíná: Automaticky / Od nuly (`yMin`) — disabled for pie
- Řazení: Chronologicky / Podle hodnoty (`sort`)
- Titulek: text input (`title`)
- Zobrazit hodnoty: toggle (`showValues`, neutral)
Bottom right: „Vložit do zprávy“.

## Instruction and help text (Czech)
- `instruction`: „Graf půjde vedení. Upravte, co je na něm zavádějící, a vložte ho do zprávy.“
- `help`: „Sloupcový graf má mít osu Y od nuly, měsíce či týdny mají jít po sobě, titulek musí odpovídat datům a vývoj v čase se neukazuje koláčem. Zvýraznili jsme, co upravit.“

## Types (`score.ts`)
```ts
export type ChartType = "bar" | "line" | "pie";
export interface Settings { type: ChartType; yMin: "auto" | "zero"; sort: "chrono" | "value"; title: string; showValues: boolean }
export type Problem = "truncatedAxis" | "pieTimeSeries" | "unsortedTime" | "wrongTitle";
export interface VariantData { unit: string; correctYear: string; data: { label: string; value: number }[]; initial: Settings; problems: Problem[] }
export interface State { settings: Settings; inserted: boolean }
export const initialState = (v: VariantData): State => ({ settings: { ...v.initial }, inserted: false });

export function problemsIn(s: Settings, v: VariantData): Set<Problem> {
  const p = new Set<Problem>();
  if (s.type === "bar" && s.yMin === "auto") p.add("truncatedAxis");     // auto axis on bars is truncated (see MiniChart)
  if (s.type === "pie") p.add("pieTimeSeries");
  if (s.sort === "value") p.add("unsortedTime");
  if (!s.title.includes(v.correctYear)) p.add("wrongTitle");
  return p;
}
```
Data is always chronological in `data`; `sort: "value"` sorts descending by value for display.

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { unit: "počet pádů", correctYear: "2026",
    data: [["VII", 42], ["VIII", 45], ["IX", 44], ["X", 47], ["XI", 46], ["XII", 48]].map(([label, value]) => ({ label, value })),
    initial: { type: "bar", yMin: "auto", sort: "value", title: "Pády pacientů, 2. pololetí 2026", showValues: false },
    problems: ["truncatedAxis", "unsortedTime"] },
  { unit: "minuty", correctYear: "2026",
    data: [["VII", 38], ["VIII", 41], ["IX", 47], ["X", 52], ["XI", 49], ["XII", 55]].map(([label, value]) => ({ label, value })),
    initial: { type: "pie", yMin: "auto", sort: "chrono", title: "Průměrná doba čekání na urgentním příjmu, 2. pololetí 2025", showValues: true },
    problems: ["pieTimeSeries", "wrongTitle"] },
  { unit: "% úplných záznamů", correctYear: "2026",
    data: [["T40", 82], ["T41", 85], ["T42", 84], ["T43", 88], ["T44", 90], ["T45", 91]].map(([label, value]) => ({ label, value })),
    initial: { type: "bar", yMin: "auto", sort: "chrono", title: "Úplnost ošetřovatelské dokumentace po týdnech, 2025", showValues: false },
    problems: ["truncatedAxis", "wrongTitle"] },
];
```
Unit test: for every variant, `problemsIn(v.initial, v)` equals exactly `v.problems`.

Note on variant 1: switching pie → **bar** with the default „Automaticky“ axis introduces `truncatedAxis`; an expert also sets the axis to zero, or chooses a line chart. That is intended.

## `MiniChart` (kit, `mock-os/MiniChart.tsx`)
```ts
interface MiniChartProps { data: { label: string; value: number }[]; type: ChartType; yMin: number | "auto"; sortByValue: boolean; title: string; showValues: boolean; width: number; height: number; unit?: string }
```
- Pure SVG. `"auto"` for bar/line = `Math.floor((min * 0.95) / 5) * 5` (reproduces the typical truncated default); a number = that baseline.
- Bar: bars from baseline, value labels optional; y-axis with 4 ticks and the baseline value printed at the bottom (so truncation is visible).
- Line: polyline with dots, same axis.
- Pie: slices with labels and percentages (no axis).
- Title on top, unit as y-axis label.

## Component (`Component.tsx`)
1. Render `MiniChart` with `yMin: settings.yMin === "zero" ? 0 : "auto"`, `sortByValue: settings.sort === "value"`.
2. Settings controls update `settings` (each has `data-help-id`: `"type"`, `"ymin"`, `"sort"`, `"title"`).
3. „Vložit do zprávy“ → `inserted = true`, `SuccessFlash "Vloženo"`, `complete()`.

## Help (when `helpActive`)
Highlight (live) every control that currently causes a problem in `problemsIn(settings, v)`: truncatedAxis → "ymin" (label „od nuly“), pieTimeSeries → "type" (label „ne koláč“), unsortedTime → "sort" (label „chronologicky“), wrongTitle → "title" (label „rok?“).

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const now = problemsIn(s.settings, v);
  const initial = new Set(v.problems);
  const fixed = v.problems.filter(p => !now.has(p)).length;
  const introduced = [...now].filter(p => !initial.has(p)).length;
  return {
    score: clamp01((fixed - introduced) / v.problems.length),
    details: { final: s.settings, fixed, introduced, remaining: [...now] },
  };
}
```

## Unit tests (`score.test.ts`)
| variant | final settings | expected |
|---|---|---|
| 0 | bar, zero, chrono | 1 |
| 0 | bar, zero, value | 0.5 |
| 0 | line, auto, chrono | 1 |
| 0 | pie, auto, chrono | (2 − 1)/2 = 0.5 |
| 0 | unchanged | 0 |
| 1 | line, chrono, title with 2026 | 1 |
| 1 | bar, auto, chrono, title 2026 | (2 − 1)/2 = 0.5 |
| 1 | bar, zero, chrono, title 2026 | 1 |
| 2 | bar, zero, title 2026 | 1 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A3-L4-fix-chart", area: 3, level: 4,
  competences: [{ id: "3.2", refs: ["CS3.2.13", "LO3.2.23"] }, { id: "1.2" }, { id: "3.1" }],
  ksa: ["skill"], aiLabel: "none",
  title: "Fix a misleading chart for a management report",
  instruction: () => "Graf půjde vedení. Upravte, co je na něm zavádějící, a vložte ho do zprávy.",
  help: () => "Sloupcový graf má mít osu Y od nuly, měsíce či týdny mají jít po sobě, titulek musí odpovídat datům a vývoj v čase se neukazuje koláčem. Zvýraznili jsme, co upravit.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] `MiniChart` renders bar, line, pie; truncated baseline value is printed on the axis.
- [ ] `problemsIn(initial)` equals `problems` for each variant (unit test).
- [ ] Help highlights update live.

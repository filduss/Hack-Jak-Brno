# A5-L2-adjust-setting — Adjust the screen to a colleague's need

| Field | Value |
|---|---|
| ID / folder | `A5-L2-adjust-setting` → `web/src/assessment/tests/a5-l2-adjust-setting/` |
| Area · level | 5 Problem solving · L2 Intermediate |
| Competences | primary `5.2` (CS5.2.06 "adjust features of one's digital environment to suit one's own and others' needs"; LO5.2.09); secondary `5.1` (CS5.1.07), `4.3` (variant 1) |
| K/S/A · AI label | skill · implicit (dictation uses speech recognition) |
| Time limit · pass time | 30 s · 20 s |
| Completion | button (frame's „Hotovo“) |
| Variants | 3 (each a different need) |
| Kit components | `Screen`, `NisWindow`, `MenuBar`, `SettingsPanel`, `Slider`, `Toggle`, `Highlight` |
| Effort | M |

## Why this test
The new NIS will be used by people with very different eyesight, hands and working hours. Knowing that the environment can be adapted — and finding where — makes the difference between "I can't use this" and "this works for me".

## Screen
`NisWindow` (maximised) showing a nursing plan text at 13 px (small on purpose) and a text field „Poznámka“. `menu` = `MenuBar` with „Soubor“ (decorative) and „Zobrazit“: items `zoom100` Lupa 100 %, `zoom125` 125 %, `zoom150` 150 %, `zoom200` 200 %, `dark` Tmavý režim (checked state). `titleExtra` = ⚙ button opening a right-side `SettingsPanel` „Nastavení zobrazení“:
- Velikost textu: `Slider` 80–200, step 5, unit „%“
- Tmavý režim: `Toggle`
- Noční světlo (teplejší barvy): `Toggle`
- Diktování (převod řeči na text): `Toggle`
- Vysoký kontrast: `Toggle`

A yellow sticky note (rotated 2°, top-right of the NIS window) shows the colleague's need.

Effects (visible immediately): `zoom` → `NisWindow fontScale = zoom / 100`; `dark` → `theme="dark"`; `night` → `theme="night"` (dark wins if both); `highContrast` → `highContrast`; `dictation` → a 🎤 icon and „Diktování zapnuto“ appear in the Poznámka field.

## Instruction and help text (Czech)
- `instruction`: „Kolegyně vám nechala vzkaz. Upravte počítač podle její potřeby a klikněte Hotovo.“
- `help`: per variant:
  - v0: „Zvětšete písmo: menu Zobrazit → Lupa 150 %, nebo ⚙ → Velikost textu, nebo stiskněte Ctrl a +.“
  - v1: „Klikněte na ⚙ a zapněte Tmavý režim nebo Noční světlo.“
  - v2: „Klikněte na ⚙ a zapněte Diktování.“

## Types (`score.ts`)
```ts
export interface Settings { zoom: number; dark: boolean; night: boolean; dictation: boolean; highContrast: boolean }
export const DEFAULTS: Settings = { zoom: 100, dark: false, night: false, dictation: false, highContrast: false };
export type Need = "zoom" | "glare" | "dictation";
export interface VariantData { need: Need; note: string; help: string }
export interface State { settings: Settings; methods: ("menu" | "panel" | "shortcut")[] }
export const initialState = (): State => ({ settings: { ...DEFAULTS }, methods: [] });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { need: "zoom", note: "Na tohle písmo už nevidím, je moc malé. M.", help: "Zvětšete písmo: menu Zobrazit → Lupa 150 %, nebo ⚙ → Velikost textu, nebo stiskněte Ctrl a +." },
  { need: "glare", note: "V noci mě ta bílá obrazovka strašně oslňuje. J.", help: "Klikněte na ⚙ a zapněte Tmavý režim nebo Noční světlo." },
  { need: "dictation", note: "Po operaci ruky píšu jen pomalu jednou rukou. H.", help: "Klikněte na ⚙ a zapněte Diktování." },
];
```

## Component (`Component.tsx`)
1. Menu → `setZoom(125 | 150 | …, "menu")` / toggle dark (`"menu"`).
2. Panel controls → update settings, method `"panel"`.
3. Shortcut: the frame is focused at mount; add `onKeyDown` on the test root: if `(e.ctrlKey || e.metaKey)` and `e.key` is `"+"` or `"="` → `zoom = min(200, zoom + 10)`; `"-"` → `max(80, zoom - 10)`; `"0"` → 100; always `e.preventDefault()` so the browser page does not zoom (verify in Chrome and Firefox; if a browser still zooms, document it and rely on menu/panel). Method `"shortcut"`.
4. `methods` collects distinct methods used.
5. `data-help-id`s: `"menu-zobrazit"`, `"gear"`, `"set-zoom"`, `"set-dark"`, `"set-night"`, `"set-dictation"`.

## Help (when `helpActive`)
- v0: highlight the „Zobrazit“ menu („Lupa“) and the ⚙ button; when the panel is open, the zoom slider.
- v1: highlight ⚙; when open, the Tmavý režim and Noční světlo rows.
- v2: highlight ⚙; when open, the Diktování row.
Never change a setting for the user.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const x = s.settings;
  let base = 0;
  if (v.need === "zoom") base = x.zoom >= 125 && x.zoom <= 200 ? 1 : x.zoom >= 110 ? 0.5 : 0;
  if (v.need === "glare") base = x.dark || x.night ? 1 : 0;
  if (v.need === "dictation") base = x.dictation ? 1 : 0;
  const related: (keyof Settings)[] = v.need === "zoom" ? ["zoom"] : v.need === "glare" ? ["dark", "night"] : ["dictation"];
  const unrelated = (Object.keys(DEFAULTS) as (keyof Settings)[])
    .filter(k => !related.includes(k) && x[k] !== DEFAULTS[k]).length;
  const value = base === 0 ? 0 : clamp01(base - 0.2 * unrelated);
  return { score: value, details: { final: x, methods: s.methods, unrelatedChanges: unrelated } };
}
```

## Unit tests (`score.test.ts`)
| variant | final settings | expected |
|---|---|---|
| 0 | zoom 150 | 1 |
| 0 | zoom 115 | 0.5 |
| 0 | zoom 150 + highContrast | 0.8 |
| 0 | zoom 150 + dark + dictation | 0.6 |
| 0 | dark only | 0 |
| 1 | night | 1 |
| 1 | dark + night | 1 |
| 2 | dictation | 1 |
| 2 | defaults | 0 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A5-L2-adjust-setting", area: 5, level: 2,
  competences: [{ id: "5.2", refs: ["CS5.2.06", "LO5.2.09"] }, { id: "5.1", refs: ["CS5.1.07"] }, { id: "4.3" }],
  ksa: ["skill"], aiLabel: "implicit",
  title: "Adjust the screen to a colleague's need",
  instruction: () => "Kolegyně vám nechala vzkaz. Upravte počítač podle její potřeby a klikněte Hotovo.",
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000, completion: "button", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Menu, panel and shortcut all work and visibly change the NIS window only (not the runner).
- [ ] Ctrl + / Ctrl − inside the frame does not zoom the browser page (or the limitation is documented).
- [ ] Help targets depend on variant and on whether the panel is open.

## One-try grading (2026-11-28)
Superseded parts: time limit, pass time, help and retry no longer exist (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`). Soubor → Tisk is a marked wrong button.

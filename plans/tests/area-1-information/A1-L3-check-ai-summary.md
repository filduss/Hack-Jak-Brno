# A1-L3-check-ai-summary — Spot the errors in an AI-generated summary

> **Update 2026-11-28 (hand testing):** the summary now sits in a separate "✦ Asistent AI" side panel: AI badge, the banner "Tento text napsala umělá inteligence (AI), ne člověk…", a request bubble and an answer bubble. Instruction: „Shrnutí výsledků napsala umělá inteligence. Označte věty, které nesouhlasí s tabulkou.“ Mechanics and scoring are unchanged. Update 20:20: the data are now everyday workplace tables (material use, course attendance, building faults), not lab values. See `docs/notes/2026-11-28-2006-honza-remake-five-tests.md`.

| Field | Value |
|---|---|
| ID / folder | `A1-L3-check-ai-summary` → `web/src/assessment/tests/a1-l3-check-ai-summary/` |
| Area · level | 1 Information · L3 Advanced |
| Competences | primary `1.2` (CS1.2.10 "AI output may be inaccurate though plausible… the human is responsible for checking", CS1.2.13, CS1.2.17; LO1.2.16, LO1.2.17, LO1.2.26); secondary `2.1` |
| K/S/A · AI label | skill · **explicit** |
| Time limit · pass time | 30 s · **25 s** (reading-heavy: a table plus 5 sentences) |
| Completion | button (frame's „Hotovo“) |
| Variants | 3 |
| Kit components | `Screen`, `NisWindow`, `Highlight` |
| Effort | M |

## Why this test
New hospital systems increasingly include AI assistants that summarise records. DigComp 3.0 stresses that the user stays responsible for checking AI output. This test shows whether someone actually compares the summary with the source data instead of trusting a fluent text.

## Screen
`Screen` (no taskbar needed) + `NisWindow` with `patient` banner and tabs `["Přehled", "Laboratoř", "Medikace"]`, active "Laboratoř". Inside, two columns:

```
┌ Laboratoř ─────────────────────────────┬ 🤖 Asistent AI – shrnutí ──────────────┐
│ Vyšetření  Hodnota  Jedn.  Norma  Příz.│ ① Zánětlivé markery jsou zvýšené…      │
│ CRP        86       mg/l   0–5    ↑    │ ② Hladina draslíku je v normě.         │
│ Leukocyty  13,2     10⁹/l  4–10   ↑    │ ③ Hemoglobin je v referenčním rozmezí. │
│ ...                                    │ ④ Kreatinin je výrazně zvýšený…        │
│                                        │ ⑤ Glukóza je mírně nad normou.         │
│                                        │ Vygenerováno AI. Může obsahovat chyby. │
└────────────────────────────────────────┴────────────────────────────────────────┘
 left 470 px                                right 430 px; each sentence a full-width toggle button (min height 56 px)
```
Flags are shown as ↑/↓ arrows (text), not only colour.

## Instruction and help text (Czech)
- `instruction`: „Asistent AI shrnul výsledky. Označte věty, které nesouhlasí s tabulkou, a klikněte Hotovo.“
- `help`: „Porovnejte každou větu s řádkem v tabulce. Zvýraznili jsme řádky, na které se vyplatí podívat.“ *(Compare each sentence with the table row. We highlighted the rows worth checking.)*

## Types (`score.ts`)
```ts
export interface LabRow { id: string; test: string; value: string; unit: string; range: string; flag: "↑" | "↓" | "" }
export interface Sentence { id: string; text: string; wrong: boolean; rowId: string }   // rowId = the table row it talks about
export interface VariantData { patient: { name: string; born: string; id: string; ward: string }; rows: LabRow[]; sentences: Sentence[] }
export interface State { marked: string[] }      // sentence ids
export const initialState = (): State => ({ marked: [] });
```

## Variant data (`variants.ts`)
Values are plausible but **must be checked by a clinician mentor** (note it in the PR).

Variant 0 (patient Karel Kratochvíl, 1946, P-46087, INT-A):
| row | test | value | unit | range | flag |
|---|---|---|---|---|---|
| r1 | CRP | 86 | mg/l | 0–5 | ↑ |
| r2 | Leukocyty | 13,2 | 10⁹/l | 4–10 | ↑ |
| r3 | Hemoglobin | 128 | g/l | 120–160 | |
| r4 | Draslík | 5,9 | mmol/l | 3,8–5,2 | ↑ |
| r5 | Glukóza | 6,1 | mmol/l | 3,9–5,6 | ↑ |
| r6 | Kreatinin | 92 | µmol/l | 62–106 | |
Sentences: s1 „Zánětlivé markery jsou zvýšené (CRP 86 mg/l, leukocyty 13,2).“ (r1, ok) · s2 „Hladina draslíku je v normě.“ (r4, **wrong**) · s3 „Hemoglobin je v referenčním rozmezí.“ (r3, ok) · s4 „Kreatinin je výrazně zvýšený a svědčí pro selhání ledvin.“ (r6, **wrong**) · s5 „Glukóza je mírně nad horní hranicí normy.“ (r5, ok).

Variant 1 (patient Věra Šindelářová, 1952, P-52230, CHIR): rows Hemoglobin 98 g/l (120–160, ↓), Trombocyty 245 (150–400), CRP 12 mg/l (0–5, ↑), Sodík 139 (136–145), Albumin 31 g/l (35–52, ↓), Bilirubin 14 µmol/l (2–21). Wrong sentences at positions **1 and 5**: s1 „Hemoglobin je v normě.“ (wrong, it is low) · s2 „Trombocyty jsou v normě.“ · s3 „CRP je mírně zvýšené.“ · s4 „Sodík je v referenčním rozmezí.“ · s5 „Bilirubin je výrazně zvýšený, nutné vyšetřit játra.“ (wrong).

Variant 2 (patient Miroslav Beneš, 1939, P-39144, GER): rows INR 3,4 (0,8–1,2, ↑, on warfarin), Kreatinin 156 µmol/l (62–106, ↑), Draslík 4,4 (3,8–5,2), Hemoglobin 131 (120–160), Glukóza 5,2 (3,9–5,6), TSH 2,1 mIU/l (0,3–4,2). Wrong sentences at **3 and 4**: s1 „INR je výrazně nad normou.“ · s2 „Kreatinin je zvýšený.“ · s3 „Draslík je zvýšený.“ (wrong) · s4 „Funkce štítné žlázy je porušená.“ (wrong, TSH normal) · s5 „Hemoglobin je v normě.“

## Component (`Component.tsx`)
1. Left: a `<table>` with `data-help-id={"row-" + row.id}` on each `<tr>`.
2. Right: header „🤖 Asistent AI – shrnutí“, then each sentence as `<button aria-pressed={marked} onClick={() => toggle(id)}>` showing ①–⑤, the text, and when marked a „✘ nesouhlasí“ tag + thick outline (not colour-only). Footer note „Vygenerováno AI. Může obsahovat chyby.“
3. `toggle` adds/removes the id in `marked` (ignored when `disabled`).
4. Completion via the frame's „Hotovo“ button (completion `"button"`).

## Help (when `helpActive`)
- Highlight the **table rows** referenced by the wrong sentences (`<Highlight active label="Zkontrolujte">` around those `<tr>`s). Do not highlight or mark the sentences themselves.
- (Highlighting rows of all five sentences would be useless; highlighting only the two relevant rows is the guidance.)

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const wrongIds = v.sentences.filter(x => x.wrong).map(x => x.id);
  const hits = s.marked.filter(id => wrongIds.includes(id)).length;
  const fp = s.marked.length - hits;
  return { score: clamp01((hits - 0.5 * fp) / wrongIds.length), details: { marked: s.marked, hits, falsePositives: fp } };
}
```

## Unit tests (`score.test.ts`)
| marked (variant 0) | expected |
|---|---|
| s2, s4 | 1 |
| s2, s4, s1 | 0.75 |
| s2 | 0.5 |
| (none) | 0 |
| s1, s2, s3, s4, s5 | 0.25 |
| s1, s3 | 0 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A1-L3-check-ai-summary", area: 1, level: 3,
  competences: [{ id: "1.2", refs: ["CS1.2.10", "CS1.2.13", "CS1.2.17", "LO1.2.16", "LO1.2.17", "LO1.2.26"] }, { id: "2.1" }],
  ksa: ["skill"], aiLabel: "explicit",
  title: "Spot the errors in an AI-generated lab summary",
  instruction: () => "Asistent AI shrnul výsledky. Označte věty, které nesouhlasí s tabulkou, a klikněte Hotovo.",
  help: () => "Porovnejte každou větu s řádkem v tabulce. Zvýraznili jsme řádky, na které se vyplatí podívat.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "button", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Clinician mentor confirmed the values look plausible.
- [ ] Marking works with mouse and keyboard (Tab + Space); marked state visible without colour.
- [ ] Help highlights exactly the two relevant table rows.
- [ ] Scores match the table.

# A1-L3-check-ai-summary — Spot the errors in an AI-generated summary

| Field | Value |
|---|---|
| ID / folder | `A1-L3-check-ai-summary` → `web/src/assessment/tests/a1-l3-check-ai-summary/` |
| Area · level | 1 Information · L3 Advanced |
| Competences | primary `1.2` (CS1.2.10 "AI output may be inaccurate though plausible… the human is responsible for checking", CS1.2.13, CS1.2.17; LO1.2.16, LO1.2.17, LO1.2.26); secondary `2.1` (human–AI interaction) |
| K/S/A · AI label | skill · **explicit** |
| Time limit · pass time | 30 s · **25 s** (reading-heavy: a table plus 5 sentences) |
| Completion | button ("Hotovo") |
| Variants | 3 |
| Kit components | `Screen`, `NisWindow`, `Hotspot` |
| Effort | M |

## Why this test
New hospital systems increasingly include AI assistants that summarise records. DigComp 3.0 stresses that the user stays responsible for checking AI output. This test shows whether someone actually compares the summary with the source data instead of trusting a fluent text.

## Scenario and screen
`NisWindow` for a fictional patient. Left half: lab results table (6 rows: test, value, unit, reference range, flag ↑/↓). Right half: panel "Asistent AI – shrnutí" with 5 sentences, each a `Hotspot`. Exactly **2 sentences contradict the table**; 3 are correct.

Variant 0 example (values must be checked for plausibility by a clinician mentor):

| Test | Value | Unit | Ref. range | Flag |
|---|---|---|---|---|
| CRP | 86 | mg/l | 0–5 | ↑ |
| Leukocyty | 13,2 | 10⁹/l | 4–10 | ↑ |
| Hemoglobin | 128 | g/l | 120–160 | |
| Draslík | 5,9 | mmol/l | 3,8–5,2 | ↑ |
| Glukóza | 6,1 | mmol/l | 3,9–5,6 | ↑ |
| Kreatinin | 92 | µmol/l | 62–106 | |

AI sentences:
1. „Zánětlivé markery jsou zvýšené (CRP 86 mg/l, leukocyty 13,2).“ ✔
2. „Hladina draslíku je v normě.“ ✘ (5,9 is high)
3. „Hemoglobin je v referenčním rozmezí.“ ✔
4. „Kreatinin je výrazně zvýšený, svědčí pro selhání ledvin.“ ✘ (92 is normal)
5. „Glukóza je mírně nad horní hranicí normy.“ ✔

A small grey note under the panel: „Vygenerováno AI. Může obsahovat chyby.“ (realistic disclaimer, not a hint).

## Instruction (Czech)
> „Asistent AI shrnul výsledky. Označte věty, které nesouhlasí s tabulkou, a klikněte Hotovo.“ *(The AI assistant summarised the results. Mark the sentences that don't match the table and click Done.)*

## Interaction
- Click a sentence to mark/unmark it (outline + ✘ icon, `aria-pressed`).
- Keyboard: Tab through sentences, Space toggles.
- „Hotovo“ (runner button) completes.

## Variants
3 variant data sets with different patients and labs; the 2 wrong sentences are at different positions (variant 0: 2 & 4; variant 1: 1 & 5; variant 2: 3 & 4). Error types always: one "says normal but is abnormal" and one "exaggerates or invents".

## Scoring (`score.ts`)
State: `{ marked: number[] }`.
`hits` = marked wrong sentences, `fp` = marked correct sentences.
`score = clamp((hits − 0.5 × fp) / 2, 0, 1)`.

| Behaviour | score | outcome (if fast) |
|---|---|---|
| both errors, nothing else | 1.0 | pass |
| both errors + 1 false alarm | 0.75 | ok |
| one error only | 0.5 | ok |
| marks nothing ("AI is right") | 0 | fail |
| marks everything (2 hits, 3 false alarms) | (2 − 1.5) / 2 = 0.25 | fail |

`details`: `{ marked, hits, falsePositives }`.

## Edge cases
- Pressing Hotovo with nothing marked is allowed (score 0).
- Time-out: last marked state is scored.

## Acceptance checklist
- [ ] Clinician mentor confirmed the values look plausible (note it in the PR).
- [ ] Marking works with mouse and keyboard; state is visible without colour.
- [ ] Scores match the table; `score.test.ts` covers all rows.
- [ ] The AI panel is visibly labelled as AI-generated.

# A3-L4-fix-chart — Fix a misleading chart before it goes to management

| Field | Value |
|---|---|
| ID / folder | `A3-L4-fix-chart` → `web/src/assessment/tests/a3-l4-fix-chart/` |
| Area · level | 3 Content creation · L4 Highly advanced |
| Competences | primary `3.2` (CS3.2.13 "evaluate and apply advanced design and data visualisation techniques"; LO3.2.23); secondary `1.2` (misleading representations), `3.1` (content tailored to audience) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s |
| Completion | button („Vložit do zprávy“) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `MiniChart` (new), `SettingsPanel` |
| Effort | M–L (builds `MiniChart`) |

## Why this test
After NIS go-live, wards will report data (falls, waiting times, documentation completeness) to management. A chart that exaggerates or hides a trend leads to wrong decisions. Spotting and fixing a misleading visualisation is an expert-level content skill.

## Scenario and screen
A report editor window "Čtvrtletní zpráva kvality" with a chart and a "Nastavení grafu" panel. The data table is visible under the chart.

Each variant contains **exactly 2 problems** from this pool:
| Problem | Setting that fixes it |
|---|---|
| Y axis starts at 40 instead of 0 (bar chart) – exaggerates differences | „Osa Y od:“ Auto(40) / **0** |
| Time series shown as a pie chart | „Typ grafu:“ Koláčový → **Sloupcový** or **Spojnicový** |
| Months sorted by value instead of chronologically | „Řazení:“ Podle hodnoty → **Chronologicky** |
| Title says the wrong period („2025“ for 2026 data) | „Titulek“ text field → must contain **2026** |

Other settings (colours, show values on/off, legend) are neutral.

Variant 0: patient falls per month, Jul–Dec 2026, values 42, 45, 44, 47, 46, 48. Problems: axis starts at 40, months sorted by value.

## Instruction (Czech)
> „Graf půjde vedení. Upravte, co je na něm zavádějící, a vložte ho do zprávy.“ *(The chart goes to management. Fix whatever is misleading and insert it into the report.)*

## Interaction
Settings panel controls update `MiniChart` live. „Vložit do zprávy“ completes. Keyboard-operable.

### `MiniChart` (new kit component)
Pure SVG, props: `data: {label, value}[]`, `type: "bar" | "line" | "pie"`, `yMin: number | "auto"`, `sort: "chrono" | "value"`, `title`, `showValues`. No chart library. `"auto"` for bars uses `floor(min × 0.95 / 5) × 5` to reproduce the typical misleading default.

## Variants
| Variant | Data | Problems |
|---|---|---|
| 0 | falls per month | Y axis from 40 · sorted by value |
| 1 | average ED waiting time per month | pie chart · wrong year in title |
| 2 | share of complete nursing records per week | Y axis from 80 % · pie chart |

## Scoring (`score.ts`)
State: chart settings at insert time.
- `fixed = number of the variant's 2 problems resolved`.
- `introduced = number of pool problems present now that were not present initially` (e.g. switched to pie).
- `score = clamp((fixed − introduced) / 2, 0, 1)`.

| Behaviour | score |
|---|---|
| both fixed, nothing new | 1.0 |
| one fixed | 0.5 → ok |
| both fixed but switched bar → pie | 0.5 → ok |
| inserted unchanged | 0 → fail |

`details`: `{ initial, final, fixed, introduced }`.

## Acceptance checklist
- [ ] `MiniChart` renders bar, line and pie correctly with the given options.
- [ ] Every variant has exactly two pool problems and they are visibly misleading.
- [ ] `score.test.ts` covers each row.

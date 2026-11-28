# A3-L4-conditional-format — Make out-of-range values highlight themselves

| Field | Value |
|---|---|
| ID / folder | `A3-L4-conditional-format` → `web/src/assessment/tests/a3-l4-conditional-format/` (replaces `A3-L4-fix-chart`) |
| Area · level | 3 Content creation · L4 Highly advanced |
| Competences | `3.2`: CS3.2.13, LO3.2.23 (advanced data visualisation); `1.3`: CS1.3.20; `3.4`: CS3.4.17 (automate a routine task) |
| K/S/A · AI label | skill · none |
| Completion · retry | auto on every applied rule or manual fill · keep |
| Variants | clinical: temperature > 38, glycaemia > 10, saturation < 92; admin: overtime > 20, stock < 10, waiting time > 30 |

## Why
The team wanted "a little more advanced Excel". Conditional formatting is the spreadsheet skill that turns a table into a self-updating visual check: a data-visualisation technique (CS3.2.13) and the automation of a routine look-up (CS3.4.17). A manual fill colour looks the same today but does not follow new values. That difference is what the test measures.

## Flow
Select column C (click its letter, or click + Shift+click) → Podmíněné formátování ▾ → Větší než… / Menší než… / Mezi… / Rovná se… → type the threshold → OK. Matching cells turn red with a "!" mark. A status line shows the active rule. A new rule replaces the old one.

## Scoring (by effect)
- 1 = a rule on all 10 data cells of column C, highlighting exactly the expected cells. Any equivalent rule counts.
- 0.5 = the right cells, but the rule misses part of the column.
- 0 = anything else, including a manual fill alone.

No value equals the threshold.

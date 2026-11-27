# <ID> — <short English title>

| Field | Value |
|---|---|
| ID / folder | `A?-L?-slug` → `web/src/assessment/tests/a?-l?-slug/` |
| Area · level | ? · L? (Basic / Intermediate / Advanced / Highly advanced) |
| Competences | primary `?.?` (CS…, LO…); secondary `?.?` |
| K/S/A · AI label | skill · none / implicit / explicit |
| Time limit · pass time | 30 s · 20 s (justify if different) |
| Completion | auto (when …) / button |
| Variants | ≥ 3 |
| Kit components | … |
| Effort | S / M / L |

## Why this test
One or two sentences: what real hospital situation it mimics and why it shows this competence at this level.

## Scenario and screen
What the user sees (ASCII sketch), what is pre-filled, where distractors are.

## Instruction (Czech)
> „…“ *(English gloss)*

## Interaction
Step by step what the user can do, including the keyboard/click alternative for every drag.

## Variants
Table: what changes per variant (data, wording, distractor positions). Role-specific skins if any.

## Scoring (`score.ts`)
State shape, rubric → `score` 0..1, `criticalError` conditions, `details` payload.
Expected outcomes for typical behaviours (pass / ok / fail examples).

## Edge cases
Time-out mid-drag, double actions, undo, etc.

## Acceptance checklist
- [ ] …

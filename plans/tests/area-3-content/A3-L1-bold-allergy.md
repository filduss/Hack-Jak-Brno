# A3-L1-bold-allergy — Make one word bold in a document

| Field | Value |
|---|---|
| ID / folder | `A3-L1-bold-allergy` → `web/src/assessment/tests/a3-l1-bold-allergy/` |
| Area · level | 3 Content creation · L1 Basic |
| Competences | primary `3.2` (CS3.2.04 "make changes to digital content using basic editing, formatting… functions"; LO3.2.07); secondary `3.1` (CS3.1.06 basic features of content creation tools) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto: the in-test toolbar button „💾 Uložit“ calls `complete()` (more PC-like than the runner's Hotovo button) |
| Variants | 3 |
| Kit components | `Screen`, `NisWindow` or `Window`, new kit piece `TokenEditor` |
| Effort | M (text selection is the tricky part) |

## Why this test
Selecting text and applying formatting is the gateway skill for every report, note and form. Highlighting an allergy in a discharge note is a realistic, meaningful edit.

## Scenario and screen
A small word-processor window "Propouštěcí zpráva – koncept" with a toolbar (**B**, *I*, U, 💾 Uložit) and ~4 lines of text. One line reads: „Alergie: PENICILIN – při podání vyrážka.“

## Instruction (Czech)
> „Zvýrazněte tučně slovo PENICILIN a zprávu uložte.“ *(Make the word PENICILIN bold and save the report.)*

## Interaction
- Select the word with the mouse (drag or double-click), then click **B** or press Ctrl+B (Cmd+B on Mac).
- Keyboard alternative: Tab focuses the text area; arrow keys move a word cursor; Shift+→ extends selection by word; Ctrl+B applies bold.
- 💾 Uložit completes.

### `TokenEditor` (new kit component)
Do **not** build a real rich-text editor. Render text as a list of word tokens (`<span data-i={index}>`), keep `bold: boolean[]` in state. On mouseup/keyboard selection, compute the selected token range (`window.getSelection()` + `selection.containsNode(span, true)`; double-click selects one word natively). **B** toggles bold on the selected tokens. Punctuation stays attached to its word token. This makes scoring trivial and robust.

## Variants
| Variant | Document | Target word | Similar distractor in text |
|---|---|---|---|
| 0 | discharge report | PENICILIN | „penicilinová řada“ elsewhere in lowercase |
| 1 | nursing note | LATEX | „latexové rukavice“ |
| 2 | admission note | JÓD | „jódová dezinfekce“ |

## Scoring (`score.ts`)
State: `{ bold: boolean[], saved: boolean }`.

| Result at save | score |
|---|---|
| exactly the target token bold | 1.0 |
| target bold + 1–3 extra tokens bold | 0.6 |
| target bold + more than 3 extra | 0.4 |
| target not bold, something else bold | 0.1 |
| nothing bold | 0 |

`details`: `{ boldIndices, targetIndex, method: "button" | "shortcut" }`.

## Edge cases
- Bolding the whole line then un-bolding the extras is fine; only the final state counts.
- Time-out without saving: score the current state (saving is not required for the score, only for the natural finish).

## Acceptance checklist
- [ ] Double-click + B, drag-select + Ctrl+B and keyboard-only selection all work.
- [ ] Bold state is visible as bold weight (not colour).
- [ ] `TokenEditor` is generic (text in, tokens + bold array out).
- [ ] `score.test.ts` covers each row.

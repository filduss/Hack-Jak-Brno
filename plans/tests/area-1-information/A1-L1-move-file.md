# A1-L1-move-file — Move a downloaded file into the right folder

| Field | Value |
|---|---|
| ID / folder | `A1-L1-move-file` → `web/src/assessment/tests/a1-l1-move-file/` |
| Area · level | 1 Information · L1 Basic |
| Competences | primary `1.3` (CS1.3.03 "Download, save, retrieve, move and delete digital files"; LO1.3.05) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (on the first drop into any folder, or "Přesunout" in the move dialog) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `FileExplorer`, `DndProvider`/`Draggable`/`DropZone`, `Dialog` |
| Effort | M (builds the reusable `FileExplorer`) |

## Why this test
Saving and filing documents is the most basic everyday PC action, and the new NIS will produce exported PDFs, rosters and results that people must find again. Similar folder names test careful reading, not just dragging.

## Scenario and screen
A file manager window titled "Průzkumník souborů". Left pane: folder "Stažené" (Downloads) with the one file to move. Right pane: folder "Dokumenty" with 5 folders shown as large icons with names, including one look-alike.

```
┌ Průzkumník souborů ─────────────────────────────────────┐
│ Stažené                    │ Dokumenty                   │
│ ─────────────              │ ────────────────────────    │
│ 📄 Vysledky_krev_Horak.pdf │ 📁 Pacienti – Horák Jan     │
│                            │ 📁 Pacienti – Horáková Jana │
│                            │ 📁 Rozpisy služeb           │
│                            │ 📁 Školení                  │
│                            │ 📁 Osobní                   │
└────────────────────────────┴────────────────────────────┘
```

## Instruction (Czech)
Per variant, e.g. variant 0:
> „Přesuňte stažené výsledky pana Horáka do jeho složky.“ *(Move Mr Horák's downloaded results into his folder.)*

## Interaction
- Drag the file onto a folder. The folder highlights while hovered; on drop the file disappears from "Stažené" and the folder shows a small "1" badge.
- Alternative: select the file (click), then right-click or press the "Přesunout do…" toolbar button → `Dialog` with the folder list → pick → "Přesunout".
- Keyboard: Tab to the file, Enter selects it, then "Přesunout do…" via Tab + Enter.
- The first completed move ends the test (`complete()`). No undo, to keep scoring simple.

## Variants
| Variant | File | Correct folder | Look-alike folder | Instruction |
|---|---|---|---|---|
| 0 | `Vysledky_krev_Horak.pdf` | Pacienti – Horák Jan | Pacienti – Horáková Jana | „Přesuňte stažené výsledky pana Horáka do jeho složky.“ |
| 1 | `Rozpis_sluzeb_prosinec.xlsx` | Rozpisy služeb | Rozpisy – archiv 2025 | „Přesuňte prosincový rozpis služeb do složky s rozpisy.“ |
| 2 | `Skoleni_NIS_prezentace.pptx` | Školení | Školení – testy | „Uložte prezentaci ze školení NIS do složky Školení.“ |

Folder order is shuffled per variant (seeded); the correct folder is never first.

## Scoring (`score.ts`)
State: `{ movedTo: string | null, method: "drag" | "dialog" | null }`.

| Result | score |
|---|---|
| correct folder | 1.0 |
| look-alike folder | 0.25 |
| any other folder | 0 |
| not moved | 0 |

`details`: `{ movedTo, method, correct: boolean }`.
Expected: correct in ~8 s → pass; correct in 25 s → ok; look-alike → fail.

## Edge cases
- Dropping outside any folder: the file snaps back, no report change.
- Time-out during drag: counts as not moved.

## Acceptance checklist
- [ ] Drag, dialog and keyboard paths all complete the test.
- [ ] Look-alike folder gives `fail`, correct folder in < 20 s gives `pass` in the sandbox.
- [ ] `FileExplorer` is generic (props: folders, files, onMove) so other tests can reuse it.
- [ ] `score.test.ts` covers the four rows of the table.

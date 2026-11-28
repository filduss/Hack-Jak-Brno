# A1-L1-move-file — Move a downloaded file into the right folder

| Field | Value |
|---|---|
| ID / folder | `A1-L1-move-file` → `web/src/assessment/tests/a1-l1-move-file/` |
| Area · level | 1 Information · L1 Basic |
| Competences | primary `1.3` (CS1.3.03 "Download, save, retrieve, move and delete digital files"; LO1.3.05) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (on the first completed move) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `FileTile`, `FolderTile`, `DragDropProvider`/`Draggable`/`DropZone`, `Dialog`, `Highlight`, `HelpPointer`, `SuccessFlash` |
| Effort | M |

## Why this test
Saving and filing documents is the most basic everyday PC action, and the new NIS will produce exported PDFs, rosters and results that people must find again. A look-alike folder name tests careful reading, not just dragging.

## Screen
`Screen` (taskbar on, clock „10:42  27. 11. 2026“). One `Window` titled „Průzkumník souborů“ (x 40, y 30, 880×500) with a toolbar row (button „Přesunout do…“) and two panes:

```
┌ 📁 Průzkumník souborů ─────────────────────────────────────────────┐
│ [ Přesunout do… ]                                                  │ toolbar, y +40
├───────────────────────────┬────────────────────────────────────────┤
│ Stažené                   │ Dokumenty                              │
│ ───────                   │ ─────────                              │
│ ┌──────────────────────┐  │  📁 Folder 1    📁 Folder 2   📁 Folder 3 │
│ │📄 Vysledky_krev_     │  │                                        │
│ │   Horak.pdf          │  │  📁 Folder 4    📁 Folder 5             │
│ └──────────────────────┘  │                                        │
└───────────────────────────┴────────────────────────────────────────┘
 left pane 280 px wide                right pane: 3-column grid, tiles 160×110
```

## Instruction and help text (Czech)
- `instruction`: per variant (`VARIANTS[v].instruction`).
- `help`: per variant, e.g. v0: „Chyťte soubor a přetáhněte ho na složku ‚Pacienti – Horák Jan‘. Pozor na podobnou složku Horáková.“ *(Grab the file and drag it onto 'Pacienti – Horák Jan'. Watch out for the similar Horáková folder.)*

## Types (`score.ts`)
```ts
export interface Folder { id: string; name: string; kind: "correct" | "lookalike" | "other" }
export interface VariantData {
  instruction: string; help: string;
  file: { id: string; name: string; kind: "pdf" | "xlsx" | "pptx" };
  folders: Folder[];             // display order is seededShuffle(folders, hashString(testId+variant)), but never with the correct one first
}
export interface State {
  selected: boolean;             // file clicked (for the toolbar/dialog path)
  dialogOpen: boolean;
  movedTo: string | null;        // folder id
  method: "drag" | "pick" | "dialog" | null;
}
export const initialState = (): State => ({ selected: false, dialogOpen: false, movedTo: null, method: null });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { instruction: "Přesuňte stažené výsledky pana Horáka do jeho složky.",
    help: "Chyťte soubor a přetáhněte ho na složku ‚Pacienti – Horák Jan‘. Pozor na podobnou složku Horáková.",
    file: { id: "f", name: "Vysledky_krev_Horak.pdf", kind: "pdf" },
    folders: [
      { id: "a", name: "Pacienti – Horák Jan", kind: "correct" },
      { id: "b", name: "Pacienti – Horáková Jana", kind: "lookalike" },
      { id: "c", name: "Rozpisy služeb", kind: "other" },
      { id: "d", name: "Školení", kind: "other" },
      { id: "e", name: "Osobní", kind: "other" } ] },
  { instruction: "Přesuňte prosincový rozpis služeb do složky s rozpisy.",
    help: "Chyťte soubor a přetáhněte ho na složku ‚Rozpisy služeb‘ (ne do archivu).",
    file: { id: "f", name: "Rozpis_sluzeb_prosinec.xlsx", kind: "xlsx" },
    folders: [
      { id: "a", name: "Rozpisy služeb", kind: "correct" },
      { id: "b", name: "Rozpisy – archiv 2025", kind: "lookalike" },
      { id: "c", name: "Pacienti", kind: "other" },
      { id: "d", name: "Školení", kind: "other" },
      { id: "e", name: "Formuláře", kind: "other" } ] },
  { instruction: "Uložte prezentaci ze školení NIS do složky Školení.",
    help: "Chyťte soubor a přetáhněte ho na složku ‚Školení‘ (ne ‚Školení – testy‘).",
    file: { id: "f", name: "Skoleni_NIS_prezentace.pptx", kind: "pptx" },
    folders: [
      { id: "a", name: "Školení", kind: "correct" },
      { id: "b", name: "Školení – testy", kind: "lookalike" },
      { id: "c", name: "Rozpisy služeb", kind: "other" },
      { id: "d", name: "Pacienti", kind: "other" },
      { id: "e", name: "Osobní", kind: "other" } ] },
];
```

## Component (`Component.tsx`)
1. Compute `order = useMemo(() => { let o = seededShuffle(v.folders, hashString("A1-L1-move-file" + variant)); if (o[0].kind === "correct") o = [...o.slice(1), o[0]]; return o; }, [variant])`.
2. Wrap both panes in `<DragDropProvider onDrop={(item, zone) => move(zone, "drag")} disabled={disabled || state.movedTo !== null}>`. The drag layer's click-to-pick also produces `onDrop`; distinguish only for logging: if the drop came after a pick, `method = "pick"` (the provider passes no flag; track `pickedViaClick` by listening to the file tile's `onClick` → set local `picked` flag).
3. Left pane: if `movedTo === null`, `<Draggable id="file" data-help-id="file"><FileTile .../></Draggable>`. Clicking it also sets `selected = true` (highlighted tile).
4. Right pane: for each folder in `order`: `<DropZone id={f.id} data-help-id={"folder-" + f.kind}><FolderTile id={f.id} name={f.name} badge={state.movedTo === f.id ? 1 : undefined} /></DropZone>`.
5. Toolbar „Přesunout do…“: enabled when `selected`; opens `<Dialog title="Přesunout do…">` with a list of folder buttons (same order) and „Zrušit“. Choosing one → `move(id, "dialog")`.
6. `move(folderId, method)`: if `disabled || state.movedTo` return; `setState({ ...state, movedTo: folderId, method, dialogOpen: false })`; show `<SuccessFlash show text="Přesunuto" />`; then `complete()`.

## Help (when `helpActive`)
- `<HelpPointer active fromHelpId="file" toHelpId="folder-correct" label="Přetáhněte" />`.
- Additionally `<Highlight active label="Sem">` around the correct `FolderTile`.
- Do not move the file automatically.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const kind = s.movedTo ? v.folders.find(f => f.id === s.movedTo)?.kind : undefined;
  const value = kind === "correct" ? 1 : kind === "lookalike" ? 0.25 : 0;
  return { score: value, details: { movedTo: s.movedTo, folderKind: kind ?? null, method: s.method } };
}
```

## Unit tests (`score.test.ts`)
| movedTo (variant 0) | expected |
|---|---|
| "a" (correct) | 1 |
| "b" (look-alike) | 0.25 |
| "c" | 0 |
| null | 0 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A1-L1-move-file", area: 1, level: 1,
  competences: [{ id: "1.3", refs: ["CS1.3.03", "LO1.3.05"] }],
  ksa: ["skill"], aiLabel: "none",
  title: "Move a downloaded file into the right folder",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Edge cases
- Drop outside any folder: file snaps back, nothing changes.
- Time-out during drag: counts as not moved (score 0).

## Acceptance checklist
- [ ] Drag, pick & place, toolbar dialog and keyboard-only (Tab to file, Enter, Tab to folder, Enter) all move the file and complete the test.
- [ ] The correct folder is never first; order is stable per variant.
- [ ] Correct folder in < 20 s → pass; look-alike → fail (sandbox).
- [ ] Help: pointer animates file → correct folder; outcome with help on a correct move is `ok`.

## One-try grading (2026-11-28)
Superseded parts: time limit, pass time, help and retry no longer exist (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`). Mobile Sdílet, Přejmenovat and Smazat are marked wrong buttons (end the test). A look-alike or other folder is a wrong answer.

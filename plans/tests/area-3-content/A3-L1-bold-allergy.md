# A3-L1-bold-allergy — Make one word bold in a document

| Field | Value |
|---|---|
| ID / folder | `A3-L1-bold-allergy` → `web/src/assessment/tests/a3-l1-bold-allergy/` |
| Area · level | 3 Content creation · L1 Basic |
| Competences | primary `3.2` (CS3.2.04 "make changes to digital content using basic editing, formatting… functions"; LO3.2.07); secondary `3.1` (CS3.1.06) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto: the in-test toolbar button „💾 Uložit“ calls `complete()` |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `Highlight`; test-local `TokenEditor` |
| Effort | M (text selection is the tricky part) |

## Why this test
Selecting text and applying formatting is the gateway skill for every report, note and form. Highlighting an allergy in a discharge note is a realistic, meaningful edit.

## Screen
`Screen` + `Window` „Propouštěcí zpráva – koncept.docx“ (x 60, y 30, 840×500). Toolbar row (height 48): **B** · *I* · U · | · 💾 Uložit. Below, a white "page" (padding 32 px, font 18 px, line height 1.6) with 4–5 lines of text.

## Instruction and help text (Czech)
- `instruction`: per variant, e.g. „Zvýrazněte tučně slovo PENICILIN a zprávu uložte.“
- `help`: per variant, e.g. „Dvakrát klikněte na slovo PENICILIN, pak klikněte na tlačítko B a nakonec na Uložit.“ *(Double-click the word, then click B, then Save.)*

## Types (`score.ts`)
```ts
export interface Token { id: string; text: string; line: number }
export interface VariantData { docTitle: string; lines: string[]; targetTokenId: string; targetWord: string; instruction: string; help: string }
export interface State { bold: string[]; selection: string[]; saved: boolean; method: "button" | "shortcut" | null }
export const initialState = (): State => ({ bold: [], selection: [], saved: false, method: null });
/** Tokenise: split each line on single spaces; id = `${line}-${index}`. Punctuation stays attached to the word. */
export function tokenize(lines: string[]): Token[] {
  return lines.flatMap((l, line) => l.split(" ").map((text, i) => ({ id: `${line}-${i}`, text, line })));
}
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { docTitle: "Propouštěcí zpráva – koncept.docx",
    lines: [
      "Pacient: Jan Horák, nar. 1948",
      "Diagnóza: komunitní pneumonie, zhojena.",
      "Alergie: PENICILIN – při podání vyrážka.",
      "Doporučení: antibiotika mimo penicilinovou řadu, kontrola u praktického lékaře do 7 dnů." ],
    targetTokenId: "2-1", targetWord: "PENICILIN",
    instruction: "Zvýrazněte tučně slovo PENICILIN a zprávu uložte.",
    help: "Dvakrát klikněte na slovo PENICILIN, pak klikněte na tlačítko B a nakonec na Uložit." },
  { docTitle: "Ošetřovatelský záznam.docx",
    lines: [
      "Pacientka: Věra Šindelářová, nar. 1952",
      "Alergie: LATEX – kontaktní ekzém.",
      "Při převazu používat nitrilové, ne latexové rukavice.",
      "Další převaz zítra ráno." ],
    targetTokenId: "1-1", targetWord: "LATEX",
    instruction: "Zvýrazněte tučně slovo LATEX a záznam uložte.",
    help: "Dvakrát klikněte na slovo LATEX, pak klikněte na tlačítko B a nakonec na Uložit." },
  { docTitle: "Příjmová zpráva.docx",
    lines: [
      "Pacient: Miroslav Beneš, nar. 1939",
      "Před CT vyšetřením zjištěna alergie na kontrastní látky.",
      "Alergie: JÓD – otok rtů.",
      "K dezinfekci nepoužívat jódové přípravky." ],
    targetTokenId: "2-1", targetWord: "JÓD",
    instruction: "Zvýrazněte tučně slovo JÓD a zprávu uložte.",
    help: "Dvakrát klikněte na slovo JÓD, pak klikněte na tlačítko B a nakonec na Uložit." },
];
```
Check in a unit test that `tokenize(v.lines).find(t => t.id === v.targetTokenId).text` starts with `v.targetWord`.

## Component (`Component.tsx`) and `TokenEditor`
`TokenEditor` lives in the test folder (`TokenEditor.tsx`); it may move to the kit later.

1. Render each line as a `<p>`; each token as `<span data-token={id} className={bold ? "font-bold" : ""}>{text}</span>` followed by a plain space text node. The page container has `ref={pageRef}`, `tabIndex={0}`, `aria-label="Text dokumentu"`, and `select-text` (the frame is `select-none` by default; override here).
2. **Mouse selection:** `useEffect` adds `document.addEventListener("selectionchange", onSel)`. `onSel`: `const sel = window.getSelection(); if (!sel || sel.isCollapsed || !pageRef.current?.contains(sel.anchorNode)) return;` then `ids = [...pageRef.current.querySelectorAll("[data-token]")].filter(el => sel.containsNode(el, true)).map(el => el.dataset.token)`; if `ids.length` → `setState(s => ({ ...s, selection: ids }))`. (Keep the last non-empty selection so clicking toolbar buttons does not lose it.) Double-click natively selects one word, which this handles.
3. **Keyboard selection:** local `cursor` index into the token list. When the page has focus: ArrowRight/ArrowLeft move the cursor and set `selection = [token at cursor]`; Shift+Arrow extends the selection range from an anchor. Render keyboard-selected tokens with a light background **and** an underline (so it is visible without colour).
4. **Bold:** `applyBold(method)`: if `selection` empty, do nothing; if every selected token is bold → remove them from `bold`; else add all selected to `bold`. Toolbar **B** button: `onMouseDown={e => e.preventDefault()}` (keeps the text selection) and `onClick={() => applyBold("button")}`. Shortcut: `onKeyDown` on the page container and a `keydown` listener on the frame root: `(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b"` → `e.preventDefault(); applyBold("shortcut")`.
5. *I* and U buttons are decorative (no effect; harmless).
6. **💾 Uložit** (`data-help-id="save"`): `saved = true`, `SuccessFlash "Uloženo"`, `complete()`.
7. `disabled` blocks all handlers.

## Help (when `helpActive`)
- `<Highlight active label="1. Označte">` around the target token's span (inline element: Highlight must work with `display: inline-block` wrapper; pass `className="inline-block"`).
- `<Highlight active label="2. B">` around the B button; `<Highlight active label="3. Uložit">` around save.
- Do not select or bold anything for the user.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const targetBold = s.bold.includes(v.targetTokenId);
  const extra = s.bold.filter(id => id !== v.targetTokenId).length;
  let value = 0;
  if (targetBold && extra === 0) value = 1;
  else if (targetBold && extra <= 3) value = 0.6;
  else if (targetBold) value = 0.4;
  else if (extra > 0) value = 0.1;
  return { score: value, details: { boldIds: s.bold, targetBold, extra, method: s.method, saved: s.saved } };
}
```
Saving is not needed for the score (a time-out scores the current state); it only ends the task naturally.

## Unit tests (`score.test.ts`)
| bold (variant 0) | expected |
|---|---|
| ["2-1"] | 1 |
| ["2-0", "2-1"] | 0.6 |
| ["2-0","2-1","2-2","2-3","2-4"] | 0.4 |
| ["3-3"] (the "penicilinovou" token) | 0.1 |
| [] | 0 |
Plus the `tokenize` target check for all variants.

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A3-L1-bold-allergy", area: 3, level: 1,
  competences: [{ id: "3.2", refs: ["CS3.2.04", "LO3.2.07"] }, { id: "3.1", refs: ["CS3.1.06"] }],
  ksa: ["skill"], aiLabel: "none",
  title: "Make one word bold in a document and save",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Double-click + B, drag-select + Ctrl+B, and keyboard-only (Tab into page, arrows, Ctrl+B, Tab to save) all work.
- [ ] Clicking B does not lose the selection.
- [ ] Bold is visible as weight, not colour.
- [ ] Help highlights word, B and save in order.

## One-try grading (2026-11-28)
Superseded parts: time limit, pass time, help and retry no longer exist (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`). Kurzíva and Podtržení are marked wrong buttons (no longer labelled "nefunkční").

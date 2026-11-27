# A5-L1-printer-offline — Print when the default printer is offline

| Field | Value |
|---|---|
| ID / folder | `A5-L1-printer-offline` → `web/src/assessment/tests/a5-l1-printer-offline/` |
| Area · level | 5 Problem solving · L1 Basic |
| Competences | primary `5.1` (CS5.1.03 "identify common technical issues and follow instructions to help to solve them"; LO5.1.05, LO5.1.06) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (on a successful print, PDF save, fax or cancel) |
| Variants | 3 |
| Kit components | `Screen`, `NisWindow`, `Dialog`, `Select`, `Highlight`, `SuccessFlash` |
| Effort | S |

## Why this test
"It doesn't print" is the most common technical problem on a ward, and a classic first-week issue after a new system goes live (new printer mappings). The basic skill: read the error and pick a working alternative instead of giving up or clicking Print over and over.

## Screen
`NisWindow` with a document „Propouštěcí zpráva“ in the background, and a `Dialog` „Tisk“ (width 520) in front:

```
 ⚠ Tiskárna „INT-A Sesterna“ není připojena.          ← banner (icon + text + border)
 Tiskárna: [INT-A Sesterna – offline ▼]
 Kopie:    [1]
                                   [ Zrušit ] [ Tisknout ]
```
Option labels include the status in text: „– offline“, „– připravena“, „– uloží soubor“, „– fax“.

## Instruction and help text (Czech)
- `instruction`: „Vytiskněte zprávu pro pacienta.“
- `help`: „Výchozí tiskárna je odpojená. Rozbalte seznam tiskáren, vyberte tu, která je ‚připravená‘, a klikněte Tisknout.“

## Types (`score.ts`)
```ts
export type PrinterKind = "offline" | "online" | "pdf" | "fax";
export interface Printer { id: string; name: string; kind: PrinterKind }
export interface VariantData { printers: Printer[]; defaultId: string }    // default is the offline one
export interface State { selected: string; offlineRetries: number; result: "printed" | "pdf" | "fax" | "cancelled" | null }
export const initialState = (v: VariantData): State => ({ selected: v.defaultId, offlineRetries: 0, result: null });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { defaultId: "p1", printers: [
    { id: "p1", name: "INT-A Sesterna", kind: "offline" }, { id: "p2", name: "INT-A Ambulance", kind: "online" },
    { id: "p3", name: "Uložit jako PDF", kind: "pdf" }, { id: "p4", name: "Fax – INT-A", kind: "fax" } ] },
  { defaultId: "p1", printers: [
    { id: "p1", name: "CHIR Pracovna lékařů", kind: "offline" }, { id: "p3", name: "Uložit jako PDF", kind: "pdf" },
    { id: "p4", name: "Fax – CHIR", kind: "fax" }, { id: "p2", name: "CHIR Sesterna 2", kind: "online" } ] },
  { defaultId: "p1", printers: [
    { id: "p1", name: "ADM Kancelář 1", kind: "offline" }, { id: "p4", name: "Fax – ekonomický úsek", kind: "fax" },
    { id: "p2", name: "ADM Chodba – multifunkce", kind: "online" }, { id: "p3", name: "Uložit jako PDF", kind: "pdf" } ] },
];
const SUFFIX: Record<PrinterKind, string> = { offline: " – offline", online: " – připravena", pdf: " – uloží soubor", fax: " – fax" };
```
The banner always names the default (offline) printer.

## Component (`Component.tsx`)
1. `Select` „Tiskárna“ (`data-help-id="printer"`) with labels `name + SUFFIX[kind]`; onChange → `selected`.
2. „Tisknout“ (`data-help-id="print"`): by kind of `selected`:
   - offline → `offlineRetries++`, banner flashes (shake 300 ms) with text „Tisk se nezdařil – tiskárna není připojena.“;
   - online → `result = "printed"`, `SuccessFlash "🖨 Odesláno na tiskárnu {name}"`, `complete()` after 500 ms;
   - pdf → `result = "pdf"`, flash „Uloženo jako PDF“, complete;
   - fax → `result = "fax"`, flash „Odesláno na fax“, complete.
3. „Zrušit“ → `result = "cancelled"`, complete.

## Help (when `helpActive`)
`<Highlight active label="1. Jiná tiskárna">` around the select while an offline printer is selected; once an online printer is selected, `<Highlight active label="2. Tisknout">` around the print button.

## Scoring (`score.ts`)
```ts
const VALUE = { printed: 1, pdf: 0.4, fax: 0.1, cancelled: 0 } as const;
export function score(s: State, _v: VariantData): TestReport {
  return { score: s.result ? VALUE[s.result] : 0, details: { result: s.result, offlineRetries: s.offlineRetries, selected: s.selected } };
}
```
Retries do not lower the score; they cost time (pass → ok) and are logged.

## Unit tests (`score.test.ts`)
| result | expected |
|---|---|
| printed | 1 |
| pdf | 0.4 |
| fax | 0.1 |
| cancelled | 0 |
| null | 0 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A5-L1-printer-offline", area: 5, level: 1,
  competences: [{ id: "5.1", refs: ["CS5.1.03", "LO5.1.05", "LO5.1.06"] }],
  ksa: ["skill"], aiLabel: "none",
  title: "Print when the default printer is offline",
  instruction: () => "Vytiskněte zprávu pro pacienta.",
  help: () => "Výchozí tiskárna je odpojená. Rozbalte seznam tiskáren, vyberte tu, která je ‚připravená‘, a klikněte Tisknout.",
  timeLimitMs: 30_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Status visible as text in every option and in the banner (not colour only).
- [ ] Keyboard: Tab to select, arrows, Tab to Tisknout, Enter.
- [ ] Help switches from the select to the print button.

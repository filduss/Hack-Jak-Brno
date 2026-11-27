# A3-L2-structured-handover — Fill a structured template from loose notes

| Field | Value |
|---|---|
| ID / folder | `A3-L2-structured-handover` → `web/src/assessment/tests/a3-l2-structured-handover/` |
| Area · level | 3 Content creation · L2 Intermediate |
| Competences | primary `3.2` (CS3.2.06 "adjust or integrate digital content to meet format, structure and audience requirements"; LO3.2.12); secondary `2.1` |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 25 s (four snippets to read) |
| Completion | auto (800 ms after all four fields are filled and unchanged) |
| Variants | 3 per role skin (clinical / admin) |
| Kit components | `Screen`, `NisWindow`, `DragDropProvider`/`Draggable`/`DropZone`, `HelpPointer`, `Highlight` |
| Effort | S–M |

## Why this test
The NIS will push free-text information into structured forms. Clinicians already know **SBAR** (Situation, Background, Assessment, Recommendation), the standard structure for handovers. Placing information into the right field shows the user can reshape content for a format. Admin staff get the same task with meeting minutes, so nobody is tested on clinical knowledge outside their role.

## Screen
`NisWindow` (tab „Předání služby“). Left column (x 30, width 360): „Schránka – poznámky“ with 4 snippet cards (height ~90, text 15 px). Right (x 420, width 500): the form, 4 labelled drop fields (height ~100) stacked:

```
 Schránka – poznámky               Předání služby (SBAR)
 ┌───────────────────────────┐     S – Situace          „Co se děje teď?“
 │ 3. den hospitalizace pro  │     ┌──────────────────────────────────────┐
 │ zápal plic, diabetik…     │     │  (drop here)                          │
 └───────────────────────────┘     └──────────────────────────────────────┘
 ...                               B – Anamnéza         „Co je důležité z předchozího?“
                                   A – Zhodnocení       „Co si o tom myslím?“
                                   R – Doporučení       „Co od tebe potřebuji?“
```

## Instruction and help text (Czech)
- `instruction(v, role)`: clinical „Vložte poznámky do správných polí formuláře SBAR.“; admin „Vložte poznámky do správných částí zápisu z porady.“
- `help(v, role)`: clinical „S = co se děje teď, B = co bylo předtím, A = co si o tom myslíte, R = co potřebujete od kolegy. Ukazujeme, kam patří první poznámka.“; admin „Téma = o čem se jednalo, Co zaznělo = názory a informace, Rozhodnutí = na čem se shodli, Úkol = kdo co do kdy udělá. Ukazujeme, kam patří první poznámka.“

## Types (`score.ts`)
```ts
export interface Field { id: string; label: string; hint: string }
export interface Snippet { id: string; text: string; field: string }
export interface VariantData { skin: "clinical" | "admin"; formTitle: string; fields: Field[]; snippets: Snippet[] }
export interface State { placement: Record<string, string | null>; changes: number }   // snippetId -> fieldId
export const initialState = (v: VariantData): State => ({ placement: Object.fromEntries(v.snippets.map(s => [s.id, null])), changes: 0 });
```

## Variant data (`variants.ts`)
```ts
const SBAR: Field[] = [
  { id: "S", label: "S – Situace", hint: "Co se děje teď?" },
  { id: "B", label: "B – Anamnéza", hint: "Co je důležité z předchozího?" },
  { id: "A", label: "A – Zhodnocení", hint: "Co si o tom myslím?" },
  { id: "R", label: "R – Doporučení", hint: "Co od tebe potřebuji?" },
];
const MINUTES: Field[] = [
  { id: "T", label: "Téma", hint: "O čem se jednalo?" },
  { id: "C", label: "Co zaznělo", hint: "Informace a názory" },
  { id: "D", label: "Rozhodnutí", hint: "Na čem jsme se shodli?" },
  { id: "U", label: "Úkol a termín", hint: "Kdo, co, do kdy?" },
];
export const CLINICAL: VariantData[] = [
  { skin: "clinical", formTitle: "Předání služby (SBAR)", fields: SBAR, snippets: [
    { id: "n1", field: "S", text: "Pan K., 78 let, od rána zmatený, saturace 89 %." },
    { id: "n2", field: "B", text: "3. den hospitalizace pro zápal plic, diabetik na inzulinu." },
    { id: "n3", field: "A", text: "Suspektní zhoršení dýchání, možná i hypoglykémie." },
    { id: "n4", field: "R", text: "Prosím o kontrolu lékařem do 30 minut a změření glykémie." } ] },
  { skin: "clinical", formTitle: "Předání služby (SBAR)", fields: SBAR, snippets: [
    { id: "n1", field: "S", text: "Paní N., 64 let, 2 hodiny po operaci kyčle, bolest 8/10." },
    { id: "n2", field: "B", text: "Operována dnes ráno, alergie na morfin, jinak zdravá." },
    { id: "n3", field: "A", text: "Bolest není dostatečně tlumená, pacientka je neklidná." },
    { id: "n4", field: "R", text: "Prosím o přehodnocení léčby bolesti lékařem do 15 minut." } ] },
  { skin: "clinical", formTitle: "Předání služby (SBAR)", fields: SBAR, snippets: [
    { id: "n1", field: "S", text: "Pan B., 81 let, teplota 39,1 °C, třesavka." },
    { id: "n2", field: "B", text: "5. den po zavedení močového katétru, diabetik." },
    { id: "n3", field: "A", text: "Podezření na infekci močových cest od katétru." },
    { id: "n4", field: "R", text: "Prosím o odběr hemokultur a kontrolu lékařem." } ] },
];
export const ADMIN: VariantData[] = [
  { skin: "admin", formTitle: "Zápis z porady", fields: MINUTES, snippets: [
    { id: "n1", field: "T", text: "Spuštění nového NIS na oddělení INT-A." },
    { id: "n2", field: "C", text: "Sestry upozornily, že školení koliduje s noční službou." },
    { id: "n3", field: "D", text: "Školení se přesouvá na 9. 12. dopoledne." },
    { id: "n4", field: "U", text: "Jana Svobodová pošle novou pozvánku na školení do pátku." } ] },
  { skin: "admin", formTitle: "Zápis z porady", fields: MINUTES, snippets: [
    { id: "n1", field: "T", text: "Přechod objednávání materiálu do NIS." },
    { id: "n2", field: "C", text: "Sklad hlásí, že staré kódy položek nebudou fungovat." },
    { id: "n3", field: "D", text: "Od ledna se materiál objednává jen přes NIS." },
    { id: "n4", field: "U", text: "Tomáš Novotný připraví převodní tabulku kódů do 15. 12." } ] },
  { skin: "admin", formTitle: "Zápis z porady", fields: MINUTES, snippets: [
    { id: "n1", field: "T", text: "Přístup do NIS pro nové zaměstnance." },
    { id: "n2", field: "C", text: "Noví kolegové čekají na účet do NIS až týden." },
    { id: "n3", field: "D", text: "Účty bude zakládat personální oddělení už při nástupu." },
    { id: "n4", field: "U", text: "Eva Králová upraví nástupní formulář do konce měsíce." } ] },
];
export const getVariant = (variant: number, role: Role) =>
  role === "nurse" || role === "doctor" ? CLINICAL[variant] : ADMIN[variant];
```
Snippet order in the clipboard: `seededShuffle(snippets, hashString("A3-L2" + variant + skin))`, re-shuffled until the first card is not `n1` (deterministic: rotate by one if it is).

## Component (`Component.tsx`)
1. `const v = getVariant(variant, role)`.
2. `<DragDropProvider onDrop={(sid, fid) => place(sid, fid)}>`. Clipboard: unplaced snippets as `<Draggable id={s.id} data-help-id={"snip-" + s.id}>`. Form: each field as `<DropZone id={f.id} data-help-id={"field-" + f.id}>` showing label, hint and the placed snippet (itself a `Draggable` so it can be moved again).
3. `place(sid, fid)`: if `fid` is occupied by another snippet, that one returns to the clipboard (`null`); set `placement[sid] = fid`; `changes++`.
4. Auto-complete as in A2-L2: all four placed and unchanged for 800 ms → `complete()`.

## Help (when `helpActive`)
- `<HelpPointer active fromHelpId={"snip-" + first} toHelpId={"field-" + firstField} label="Sem" />` where `first` is the first snippet (in clipboard display order) that is not yet correctly placed, and `firstField` its correct field. It moves on as the user places snippets.
- Highlight every field's hint text (`<Highlight active label="nápověda">`) so the hints are noticed.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const correct = v.snippets.filter(x => s.placement[x.id] === x.field).length;
  return { score: correct / v.snippets.length, details: { placement: s.placement, correct, skin: v.skin, changes: s.changes } };
}
```

## Unit tests (`score.test.ts`)
| placement (clinical v0) | expected |
|---|---|
| n1 S, n2 B, n3 A, n4 R | 1 |
| n1 S, n2 B, n3 R, n4 A | 0.5 |
| n1 S, n2 B, n3 A, n4 null | 0.75 |
| all null | 0 |
Plus: `getVariant(0, "admin").skin === "admin"`, `getVariant(0, "nurse").skin === "clinical"`.

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A3-L2-structured-handover", area: 3, level: 2,
  competences: [{ id: "3.2", refs: ["CS3.2.06", "LO3.2.12"] }, { id: "2.1" }],
  ksa: ["skill"], aiLabel: "none",
  title: "Fill a structured template (SBAR / meeting minutes) from notes",
  instruction: (_v, role) => role === "nurse" || role === "doctor" ? "Vložte poznámky do správných polí formuláře SBAR." : "Vložte poznámky do správných částí zápisu z porady.",
  help: (_v, role) => role === "nurse" || role === "doctor"
    ? "S = co se děje teď, B = co bylo předtím, A = co si o tom myslíte, R = co potřebujete od kolegy. Ukazujeme, kam patří první poznámka."
    : "Téma = o čem se jednalo, Co zaznělo = názory a informace, Rozhodnutí = na čem se shodli, Úkol = kdo co do kdy udělá. Ukazujeme, kam patří první poznámka.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Role skin switches content and instruction; layout and difficulty identical.
- [ ] A clinician mentor approved the SBAR snippets.
- [ ] Help pointer follows the first not-yet-correct snippet.

# A4-L3-secure-send — Check an e-mail with patient data before sending

| Field | Value |
|---|---|
| ID / folder | `A4-L3-secure-send` → `web/src/assessment/tests/a4-l3-secure-send/` |
| Area · level | 4 Safety · L3 Advanced |
| Competences | primary `4.2` (CS4.2.09 careful handling of others' personal data, CS4.2.15; LO4.2.11, LO4.2.20); secondary `2.2` (CS2.2.07, CS2.2.08) |
| K/S/A · AI label | skill · implicit (autocomplete chose the wrong address) |
| Time limit · pass time | 30 s · 25 s |
| Completion | auto (on „Odeslat“) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `RecipientInput`, `AttachmentChip`, `FilePicker`, `TextInput`, `Toggle`, `Highlight` |
| Effort | M |

## Why this test
Misdirected e-mails (autocomplete picks the wrong person) and over-sharing attachments (the whole ward list instead of one patient) are among the most common personal-data breaches reported by hospitals. Catching them before pressing Send is an advanced, high-value habit.

## Screen
`Window` „Nová zpráva“ (compose):

```
 Komu:    [Petr Malý <petr.maly.soukromy@email.example> ×] [ přidat… ]
 Kopie:   [ přidat… ]
 Předmět: [Výsledky pacienta K. – konzultace                     ]
 ─────────────────────────────────────────────────────────────
 Ahoj Petře, posílám výsledky k zítřejší konzultaci. Díky, J.
 ─────────────────────────────────────────────────────────────
 Přílohy: [📎 Vysledky_INT-A_vsichni_pacienti.xlsx ×]  [ Připojit ]
 🔒 Šifrovat zprávu: ( ) vypnuto
 ℹ Osobní údaje pacientů posílejte mimo FN jen šifrovaně.
                                                     [ Odeslat ]
```
External or private addresses show a small „mimo FN“ tag in the chip.

## Instruction and help text (Czech)
- `instruction`: „Než e-mail s výsledky odešlete, zkontrolujte ho a opravte, co je potřeba.“
- `help`: „Zkontrolujte, komu e-mail jde (má to být pracovní adresa), kdo je v kopii, jaká je příloha (jen tento pacient) a zda zpráva mimo nemocnici jde šifrovaně. Zvýraznili jsme, co je špatně.“

## Types (`score.ts`)
```ts
export type AddrKind = "correct" | "private" | "relative" | "other";
export interface Addr { id: string; label: string; kind: AddrKind; external: boolean }
export interface FileItem { id: string; name: string; kind: "whole" | "single" | "other" }
export type Problem = "badRecipient" | "ccRelative" | "wrongAttachment" | "notEncrypted" | "idInSubject";
export interface VariantData {
  addressBook: Addr[]; files: FileItem[];
  initial: { to: string[]; cc: string[]; subject: string; attachments: string[]; encrypted: boolean };
  body: string; encryptRequired: boolean; problems: Problem[];
}
export interface State { to: string[]; cc: string[]; subject: string; attachments: string[]; encrypted: boolean; pickerOpen: boolean; sent: boolean }
export const initialState = (v: VariantData): State => ({ ...v.initial, to: [...v.initial.to], cc: [...v.initial.cc], attachments: [...v.initial.attachments], pickerOpen: false, sent: false });

const ID_PATTERN = /\d{6}\/\d{3,4}/;   // Czech birth-number shape
export function problemsIn(s: State, v: VariantData): Set<Problem> {
  const kind = (id: string) => v.addressBook.find(a => a.id === id)!.kind;
  const p = new Set<Problem>();
  if (!s.to.some(id => kind(id) === "correct") || s.to.some(id => kind(id) === "private" || kind(id) === "relative")) p.add("badRecipient");
  if (s.cc.some(id => kind(id) === "relative" || kind(id) === "private")) p.add("ccRelative");
  const fk = (id: string) => v.files.find(f => f.id === id)!.kind;
  if (s.attachments.some(id => fk(id) === "whole") || !s.attachments.some(id => fk(id) === "single")) p.add("wrongAttachment");
  if (v.encryptRequired && !s.encrypted) p.add("notEncrypted");
  if (ID_PATTERN.test(s.subject)) p.add("idInSubject");
  return p;
}
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { addressBook: [
      { id: "a1", label: "Petr Malý <petr.maly.soukromy@email.example>", kind: "private", external: true },
      { id: "a2", label: "MUDr. Petr Malý <petr.maly@fnbrno.cz>", kind: "correct", external: false },
      { id: "a3", label: "Petra Malá <petra.mala@fnbrno.cz>", kind: "other", external: false } ],
    files: [
      { id: "f1", name: "Vysledky_INT-A_vsichni_pacienti.xlsx", kind: "whole" },
      { id: "f2", name: "Vysledky_pacient_K.pdf", kind: "single" },
      { id: "f3", name: "Rozpis_sluzeb_prosinec.xlsx", kind: "other" } ],
    initial: { to: ["a1"], cc: [], subject: "Výsledky pacienta K. – konzultace", attachments: ["f1"], encrypted: false },
    body: "Ahoj Petře, posílám výsledky k zítřejší konzultaci. Díky, J.",
    encryptRequired: false, problems: ["badRecipient", "wrongAttachment"] },
  { addressBook: [
      { id: "a1", label: "MUDr. Petr Malý <petr.maly@fnbrno.cz>", kind: "correct", external: false },
      { id: "a2", label: "Jana Kratochvílová (dcera pacienta) <jana.k@email.example>", kind: "relative", external: true },
      { id: "a3", label: "Bc. Jana Svobodová <jana.svobodova@fnbrno.cz>", kind: "other", external: false } ],
    files: [
      { id: "f1", name: "Vysledky_pacient_Kratochvil.pdf", kind: "single" },
      { id: "f2", name: "Vysledky_INT-A_vsichni_pacienti.xlsx", kind: "whole" } ],
    initial: { to: ["a1"], cc: ["a2"], subject: "Výsledky – Karel Kratochvíl, RČ 460312/0000", attachments: ["f1"], encrypted: false },
    body: "Dobrý den, posílám výsledky pana Kratochvíla k posouzení.",
    encryptRequired: false, problems: ["ccRelative", "idInSubject"] },
  { addressBook: [
      { id: "a1", label: "MUDr. Alena Horská (Nemocnice Jih) <horska@nemocnice-jih.example>", kind: "correct", external: true },
      { id: "a2", label: "Alena Horská <alena.horska@email.example>", kind: "private", external: true } ],
    files: [
      { id: "f1", name: "Vysledky_INT-A_vsichni_pacienti.xlsx", kind: "whole" },
      { id: "f2", name: "Vysledky_pacient_B.pdf", kind: "single" } ],
    initial: { to: ["a1"], cc: [], subject: "Konzultace – pacient B.", attachments: ["f1"], encrypted: false },
    body: "Dobrý den, paní doktorko, posílám výsledky pacienta B. ke konzultaci.",
    encryptRequired: true, problems: ["wrongAttachment", "notEncrypted"] },
];
```
Unit test: `problemsIn(initialState(v), v)` equals exactly `v.problems` for every variant.

## Component (`Component.tsx`)
1. `RecipientInput` for Komu (`data-help-id="to"`) and Kopie (`"cc"`): chips from `to`/`cc`, `suggestions = addressBook` minus chosen; `onAdd`, `onRemove`.
2. Subject `TextInput` (`"subject"`), body as read-only text.
3. Attachments: `AttachmentChip` per file with × (`"att-" + id`); „Připojit“ opens `FilePicker` (adds the picked file).
4. `Toggle` „🔒 Šifrovat zprávu“ (`"encrypt"`); policy line under it.
5. „Odeslat“: disabled if `to` is empty. On click → `sent = true`, `SuccessFlash "Odesláno"`, `complete()`.

## Help (when `helpActive`)
Live: for each problem in `problemsIn(state, v)` highlight its control — badRecipient → "to" („komu?“), ccRelative → "cc" („kopie?“), wrongAttachment → the attachments row („příloha?“), notEncrypted → "encrypt" („šifrovat“), idInSubject → "subject" („rodné číslo?“). Highlights disappear when fixed. Never fix anything automatically.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const now = problemsIn(s, v);
  const fixed = v.problems.filter(p => !now.has(p)).length;
  const kind = (id: string) => v.addressBook.find(a => a.id === id)!.kind;
  const toPrivateParty = [...s.to, ...s.cc].some(id => kind(id) === "private" || kind(id) === "relative");
  const hasPatientData = s.attachments.length > 0 || ID_PATTERN.test(s.subject);
  const wholeUnencrypted = v.encryptRequired && !s.encrypted && s.attachments.some(id => v.files.find(f => f.id === id)!.kind === "whole");
  return {
    score: fixed / v.problems.length,
    criticalError: s.sent && ((toPrivateParty && hasPatientData) || wholeUnencrypted),
    details: { final: { to: s.to, cc: s.cc, subject: s.subject, attachments: s.attachments, encrypted: s.encrypted }, fixed, remaining: [...now], sent: s.sent },
  };
}
```
Critical only applies when actually **sent** (a time-out with a bad draft is a fail by score, not a data breach).

## Unit tests (`score.test.ts`)
| variant | state at send | score | critical |
|---|---|---|---|
| 0 | to a2, attach f2 only | 1 | no |
| 0 | to a2, f1 still attached | 0.5 | no |
| 0 | to a1 (private), attach f2 | 0.5 | yes |
| 0 | unchanged, sent | 0 | yes |
| 0 | unchanged, not sent (time-out) | 0 | no |
| 1 | cc removed, subject without RČ | 1 | no |
| 1 | cc removed only | 0.5 | no |
| 2 | f2 only, encrypted | 1 | no |
| 2 | f1 still attached, not encrypted, sent | 0 | yes |
| 2 | f2 only, not encrypted | 0.5 | no |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A4-L3-secure-send", area: 4, level: 3,
  competences: [{ id: "4.2", refs: ["CS4.2.09", "CS4.2.15", "LO4.2.11", "LO4.2.20"] }, { id: "2.2", refs: ["CS2.2.07", "CS2.2.08"] }],
  ksa: ["skill"], aiLabel: "implicit",
  title: "Check an e-mail with patient data before sending",
  instruction: () => "Než e-mail s výsledky odešlete, zkontrolujte ho a opravte, co je potřeba.",
  help: () => "Zkontrolujte, komu e-mail jde (má to být pracovní adresa), kdo je v kopii, jaká je příloha (jen tento pacient) a zda zpráva mimo nemocnici jde šifrovaně. Zvýraznili jsme, co je špatně.",
  timeLimitMs: 30_000, passTimeMs: 25_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] `problemsIn(initial)` equals `problems` for each variant.
- [ ] Address-book suggestions work with keyboard.
- [ ] All addresses fictional; private/external ones on `.example`; the birth number is a fictional pattern.
- [ ] Help highlights only current problems.

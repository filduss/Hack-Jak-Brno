# A2-L2-choose-channel — Pick the right communication channel

| Field | Value |
|---|---|
| ID / folder | `A2-L2-choose-channel` → `web/src/assessment/tests/a2-l2-choose-channel/` |
| Area · level | 2 Communication · L2 Intermediate |
| Competences | primary `2.1` (CS2.1.08 "identify a suitable communication means for a given context"; LO2.1.15, LO2.1.19); secondary `2.5` (adapting communication to context) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (800 ms after all three situations are placed and unchanged) |
| Variants | 3 |
| Kit components | `Screen`, `DragDropProvider`/`Draggable`/`DropZone`, `Highlight` |
| Effort | S |

## Why this test
A new NIS adds new channels (in-system messages, notifications) next to phone, e-mail and team chat. Choosing the wrong one has real costs: an urgent issue sent by e-mail is read too late; a formal request in a chat gets lost.

## Screen
`Screen` without windows; a panel „Kam to pošlete?“ fills the area.

```
 Situace (left column, x 40, cards 440×110)        Kanály (right column, x 560, zones 360×140)
 ┌──────────────────────────────────────┐          ┌──────────────────────────────┐
 │ Pacientovi na pokoji 12 se náhle     │          │ 📞 Telefon                    │
 │ zhoršil stav, potřebujete lékaře hned│          │   (placed card appears here)  │
 └──────────────────────────────────────┘          └──────────────────────────────┘
 ┌──────────────────────────────────────┐          ┌──────────────────────────────┐
 │ Chcete všem z oddělení připomenout   │          │ 💬 Týmový chat oddělení       │
 │ zítřejší školení NIS.                │          └──────────────────────────────┘
 └──────────────────────────────────────┘          ┌──────────────────────────────┐
 ┌──────────────────────────────────────┐          │ ✉️ E-mail                     │
 │ Žádáte personální oddělení o potvrzení│          └──────────────────────────────┘
 │ o zaměstnání (formální, s přílohou). │
 └──────────────────────────────────────┘
```
A placed card moves into the channel zone (rendered smaller inside it) and disappears from the left column.

## Instruction and help text (Czech)
- `instruction`: „Jak to sdělíte? Přetáhněte každou situaci k nejvhodnějšímu kanálu.“
- `help`: „Co je naléhavé, řešte telefonem. Informaci pro celý tým dejte do týmového chatu. Formální žádost s přílohou pošlete e-mailem.“

## Types (`score.ts`)
```ts
export type Channel = "phone" | "chat" | "email";
export interface Situation { id: string; text: string; correct: Channel; urgent: boolean }
export interface VariantData { situations: Situation[] }    // exactly 3, one per channel
export interface State { placement: Record<string, Channel | null>; changes: number }
export const initialState = (v: VariantData): State => ({ placement: Object.fromEntries(v.situations.map(s => [s.id, null])), changes: 0 });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { situations: [
    { id: "s1", text: "Pacientovi na pokoji 12 se náhle zhoršil stav, potřebujete lékaře hned.", correct: "phone", urgent: true },
    { id: "s2", text: "Chcete všem z oddělení připomenout zítřejší školení NIS.", correct: "chat", urgent: false },
    { id: "s3", text: "Žádáte personální oddělení o potvrzení o zaměstnání (formální, s přílohou).", correct: "email", urgent: false } ] },
  { situations: [
    { id: "s1", text: "Laboratoř hlásí kritickou hodnotu draslíku, lékař o ní musí vědět okamžitě.", correct: "phone", urgent: true },
    { id: "s2", text: "Dáváte týmu vědět, že kuchyňka bude dnes odpoledne zavřená.", correct: "chat", urgent: false },
    { id: "s3", text: "Posíláte vedoucí podepsanou žádost o dovolenou.", correct: "email", urgent: false } ] },
  { situations: [
    { id: "s1", text: "Defibrilátor na chodbě před službou hlásí chybu.", correct: "phone", urgent: true },
    { id: "s2", text: "Chcete týmu sdílet nové informace o parkování.", correct: "chat", urgent: false },
    { id: "s3", text: "Posíláte hlášení o mimořádné události na oddělení kvality.", correct: "email", urgent: false } ] },
];
export const CHANNELS = [
  { id: "phone", label: "📞 Telefon" }, { id: "chat", label: "💬 Týmový chat oddělení" }, { id: "email", label: "✉️ E-mail" },
] as const;
```
Card order and channel order are `seededShuffle`d per variant.

## Component (`Component.tsx`)
1. `<DragDropProvider onDrop={(sid, ch) => place(sid, ch as Channel)}>`.
2. Left: unplaced situations as `<Draggable id={s.id} data-help-id={"sit-" + s.correct}>`.
3. Right: each channel `<DropZone id={ch.id} data-help-id={"ch-" + ch.id}>` containing its label and the placed card (also a `Draggable`, so it can be moved again).
4. `place(sid, ch)`: if another situation already sits on `ch`, swap: the other goes back to `null` (left column). Set `placement[sid] = ch`, `changes++`.
5. Auto-complete: `useEffect` on `placement`: if all three are non-null, start an 800 ms timer → `complete()`; clear the timer on any change.

## Help (when `helpActive`)
Highlight each **channel zone** with the label of the situation type that belongs there: phone „naléhavé“, chat „pro celý tým“, e-mail „formální“ (`<Highlight active label=…>`). The cards are not moved.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const correct = v.situations.filter(x => s.placement[x.id] === x.correct).length;
  const urgent = v.situations.find(x => x.urgent)!;
  return {
    score: correct / v.situations.length,
    criticalError: s.placement[urgent.id] === "email",
    details: { placement: s.placement, correct, changes: s.changes },
  };
}
```

## Unit tests (`score.test.ts`)
| placement (variant 0) | score | critical |
|---|---|---|
| s1 phone, s2 chat, s3 email | 1 | no |
| s1 phone, s2 email, s3 chat | 0.333 | no |
| s1 email, s2 chat, s3 phone | 0.333 | yes |
| s1 phone, others null (time-out) | 0.333 | no |
| all null | 0 | no |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A2-L2-choose-channel", area: 2, level: 2,
  competences: [{ id: "2.1", refs: ["CS2.1.08", "LO2.1.15", "LO2.1.19"] }, { id: "2.5" }],
  ksa: ["skill"], aiLabel: "none",
  title: "Pick the right communication channel",
  instruction: () => "Jak to sdělíte? Přetáhněte každou situaci k nejvhodnějšímu kanálu.",
  help: () => "Co je naléhavé, řešte telefonem. Informaci pro celý tým dejte do týmového chatu. Formální žádost s přílohou pošlete e-mailem.",
  timeLimitMs: 30_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Drag, pick & place and keyboard placement work; swapping works.
- [ ] Auto-complete fires once, 800 ms after the last change with all placed.
- [ ] Urgent → e-mail is a fail regardless of the rest.
- [ ] Help labels the channels, does not move cards.

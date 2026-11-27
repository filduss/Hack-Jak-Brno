# A2-L1-send-file-chat — Send the requested file in a chat

| Field | Value |
|---|---|
| ID / folder | `A2-L1-send-file-chat` → `web/src/assessment/tests/a2-l1-send-file-chat/` |
| Area · level | 2 Communication · L1 Basic |
| Competences | primary `2.2` (CS2.2.06 "simple processes to share information… in accordance with goals"; LO2.2.07); secondary `2.1` (CS2.1.01; LO2.1.10) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (on send) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `ChatLayout`, `ChatMessage`, `Composer`, `FilePicker`, `Highlight`, `HelpPointer` |
| Effort | M |

## Why this test
Team chat with attachments is how rosters, minutes and quick requests travel on a ward. The basic skill: open the attach menu, pick the right file, send it.

## Screen
`Screen` + `Window` „Zprávy“ (x 40, y 30, 880×500) containing `ChatLayout`. Left list: 3 conversations (the requester's is active). Right: the thread (2 earlier messages + the request) and the `Composer` at the bottom.

```
┌ 💬 Zprávy ─────────────────────────────────────────────────────────┐
│ ● Marie Dvořáková   │ Marie Dvořáková · 10:40                       │
│   Tým INT-A         │ Dobré ráno!                                   │
│   MUDr. Petr Malý   │ Marie Dvořáková · 10:42                       │
│                     │ Ahoj, pošleš mi prosím rozpis služeb na       │
│                     │ prosinec? Díky!                               │
│                     │                                               │
│                     │ [📎] [ Napište zprávu…              ] [Odeslat]│
└─────────────────────┴───────────────────────────────────────────────┘
```

## Instruction and help text (Czech)
- `instruction`: „V chatu vás žádají o soubor. Pošlete ho.“ *(You are asked for a file in the chat. Send it.)* (variant-independent; the message itself names the file)
- `help`: per variant, e.g. v0: „Klikněte na sponku 📎, vyberte ‚Rozpis_sluzeb_prosinec.xlsx‘ a klikněte Odeslat.“

## Types (`score.ts`)
```ts
export type FileRole = "correct" | "near" | "unrelated";
export interface PickFile { id: string; name: string; kind: "xlsx" | "docx" | "pdf" | "img"; date: string; role: FileRole }
export interface VariantData {
  requester: string; conversations: string[];   // first = requester
  earlier: string; request: string;             // earlier message text, request text
  files: PickFile[]; help: string;
}
export interface State { pickerOpen: boolean; attached: string[]; text: string; sent: boolean; sentAttached: string[]; sentText: string }
export const initialState = (): State => ({ pickerOpen: false, attached: [], text: "", sent: false, sentAttached: [], sentText: "" });
```

## Variant data (`variants.ts`)
```ts
export const VARIANTS: VariantData[] = [
  { requester: "Marie Dvořáková", conversations: ["Marie Dvořáková", "Tým INT-A", "MUDr. Petr Malý"],
    earlier: "Dobré ráno!", request: "Ahoj, pošleš mi prosím rozpis služeb na prosinec? Díky!",
    files: [
      { id: "f1", name: "Rozpis_sluzeb_listopad.xlsx", kind: "xlsx", date: "28. 10.", role: "near" },
      { id: "f2", name: "Rozpis_sluzeb_prosinec.xlsx", kind: "xlsx", date: "20. 11.", role: "correct" },
      { id: "f3", name: "Rozpis_sluzeb_prosinec_KONCEPT.xlsx", kind: "xlsx", date: "12. 11.", role: "near" },
      { id: "f4", name: "Dovolene_2026.xlsx", kind: "xlsx", date: "3. 1.", role: "unrelated" } ],
    help: "Klikněte na sponku 📎, vyberte ‚Rozpis_sluzeb_prosinec.xlsx‘ a klikněte Odeslat." },
  { requester: "MUDr. Petr Malý", conversations: ["MUDr. Petr Malý", "Marie Dvořáková", "Tým INT-A"],
    earlier: "Díky za včerejšek.", request: "Můžeš mi poslat zápis z pondělní porady?",
    files: [
      { id: "f1", name: "Zapis_porada_pondeli.docx", kind: "docx", date: "24. 11.", role: "correct" },
      { id: "f2", name: "Zapis_porada_minuly_tyden.docx", kind: "docx", date: "17. 11.", role: "near" },
      { id: "f3", name: "Program_porady.docx", kind: "docx", date: "21. 11.", role: "near" },
      { id: "f4", name: "Foto_nastenka.jpg", kind: "img", date: "24. 11.", role: "unrelated" } ],
    help: "Klikněte na sponku 📎, vyberte ‚Zapis_porada_pondeli.docx‘ a klikněte Odeslat." },
  { requester: "Tým INT-A", conversations: ["Tým INT-A", "Marie Dvořáková", "MUDr. Petr Malý"],
    earlier: "Marie: Kdo už má hotové školení NIS?", request: "Marie: Pošlete sem prosím svůj certifikát ze školení NIS.",
    files: [
      { id: "f1", name: "Pozvanka_skoleni_NIS.pdf", kind: "pdf", date: "2. 11.", role: "near" },
      { id: "f2", name: "Certifikat_BOZP_2024.pdf", kind: "pdf", date: "15. 3.", role: "near" },
      { id: "f3", name: "Certifikat_skoleni_NIS.pdf", kind: "pdf", date: "25. 11.", role: "correct" },
      { id: "f4", name: "Prezentace_NIS.pptx", kind: "docx", date: "25. 11.", role: "unrelated" } ],
    help: "Klikněte na sponku 📎, vyberte ‚Certifikat_skoleni_NIS.pdf‘ a klikněte Odeslat." },
];
```

## Component (`Component.tsx`)
1. `ChatLayout` with `conversations` (ids = names), `activeId = conversations[0]` (switching conversations is not needed; clicking others does nothing).
2. Thread: two `ChatMessage`s from the requester (`earlier`, `request`), then — after sending — my message bubble with the text and/or the attachment name.
3. `Composer`: `attachHelpId="attach"`, `sendHelpId="send"`; `onAttachClick` → `pickerOpen = true`; `onRemoveAttachment(id)` removes it; `onSend` (button or Enter in the input) is disabled when `text.trim() === "" && attached.length === 0`.
4. `FilePicker` with `files`; each list row has `data-help-id={"file-" + role}`; `onPick(id)` → `attached = [id]` (one attachment max; picking again replaces), `pickerOpen = false`; `onCancel` closes.
5. `onSend` → `sent = true`, `sentAttached = attached`, `sentText = text`; render my bubble; `complete()` after 400 ms.

## Help (when `helpActive`)
- Before the picker is open: `<Highlight active label="1.">` around 📎.
- With the picker open: `<Highlight active label="2.">` around the correct file row.
- With the correct file attached: `<Highlight active label="3.">` around „Odeslat“.
- Never attach or send automatically.

## Scoring (`score.ts`)
```ts
export function score(s: State, v: VariantData): TestReport {
  const role = s.sentAttached[0] ? v.files.find(f => f.id === s.sentAttached[0])!.role : null;
  const value = !s.sent ? 0 : role === "correct" ? 1 : role === "near" ? 0.3 : role === "unrelated" ? 0.1 : 0;
  return { score: value, details: { sent: s.sent, fileRole: role, hadText: s.sentText.trim().length > 0 } };
}
```

## Unit tests (`score.test.ts`)
| state (variant 0) | expected |
|---|---|
| sent with f2 | 1 |
| sent with f2 and text | 1 |
| sent with f1 (near) | 0.3 |
| sent with f4 | 0.1 |
| sent text only | 0 |
| f2 attached, not sent | 0 |

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A2-L1-send-file-chat", area: 2, level: 1,
  competences: [{ id: "2.2", refs: ["CS2.2.06", "LO2.2.07"] }, { id: "2.1", refs: ["CS2.1.01", "LO2.1.10"] }],
  ksa: ["skill"], aiLabel: "none",
  title: "Send the requested file in a chat",
  instruction: () => "V chatu vás žádají o soubor. Pošlete ho.",
  help: (v) => VARIANTS[v].help,
  timeLimitMs: 30_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Acceptance checklist
- [ ] Full flow with mouse and keyboard (Tab to 📎, Enter, arrows + Enter in picker, Tab to Odeslat, Enter).
- [ ] Attachment chip removable; only the state at send time is scored.
- [ ] Help highlights the next step only.

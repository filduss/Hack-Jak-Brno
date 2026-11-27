# A2-L1-send-file-chat — Send the requested file in a chat

| Field | Value |
|---|---|
| ID / folder | `A2-L1-send-file-chat` → `web/src/assessment/tests/a2-l1-send-file-chat/` |
| Area · level | 2 Communication · L1 Basic |
| Competences | primary `2.2` (CS2.2.06 "simple processes to share information… in accordance with goals"; LO2.2.07); secondary `2.1` (CS2.1.01 basic features of communication tools; LO2.1.10) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (on Send) |
| Variants | 3 |
| Kit components | `Screen`, `Window`, `ChatApp`, `FilePicker` |
| Effort | M (builds `ChatApp` and `FilePicker`) |

## Why this test
Team chat with attachments is how rosters, photos of documents and quick requests travel on a ward. The basic skill: open the attach menu, pick the right file, send it.

## Scenario and screen
`ChatApp` window "Zprávy". The conversation with the requester is already open. The last incoming message asks for a file. Composer at the bottom with 📎 (attach) and „Odeslat“.

```
┌ Zprávy ───────────────────────────────────────────────┐
│ Marie Dvořáková   │ Marie Dvořáková  10:42            │
│ Tým INT-A         │ Ahoj, pošleš mi prosím rozpis     │
│ Petr Malý         │ služeb na prosinec? Díky!         │
│                   │                                   │
│                   │ [📎] [ napište zprávu…    ] [Odeslat] │
└───────────────────┴───────────────────────────────────┘
```

`FilePicker` lists 4 files: the correct one and 3 decoys (wrong month, a draft, unrelated).

## Instruction (Czech)
> „Kolegyně vás žádá o soubor. Pošlete jí ho.“ *(Your colleague asks for a file. Send it to her.)*

## Interaction
1. Click 📎 → `FilePicker` opens.
2. Pick a file → it appears as a chip in the composer (removable with ×).
3. Optional text.
4. „Odeslat“ (or Enter in the composer) sends → message bubble with the file appears → `complete()`.

Sending only text (no file) also completes. Keyboard: all buttons reachable with Tab, picker list navigable with arrows + Enter.

## Variants
| Variant | Requester (fictional) | Request | Correct file | Decoys |
|---|---|---|---|---|
| 0 | Marie Dvořáková | roster for December | `Rozpis_sluzeb_prosinec.xlsx` | `…_listopad.xlsx`, `…_prosinec_KONCEPT.xlsx`, `Dovolene_2026.xlsx` |
| 1 | Petr Malý | minutes from Monday's meeting | `Zapis_porada_pondeli.docx` | last week's minutes, agenda, photo |
| 2 | Tým INT-A (group) | training certificate | `Certifikat_skoleni_NIS.pdf` | old certificate, invitation, slides |

## Scoring (`score.ts`)
State: `{ attached: FileId | null, sent: boolean, textOnly: boolean }`.

| Result | score |
|---|---|
| sent with correct file | 1.0 |
| sent with the draft/near-miss file | 0.3 |
| sent with an unrelated file | 0.1 |
| sent text only | 0 |
| not sent | 0 |

`details`: `{ attached, sent, hadText }`.

## Edge cases
- Attaching the wrong file, removing it, attaching the right one: only the final sent state counts.
- Clicking Send with an empty composer: button disabled.

## Acceptance checklist
- [ ] Full flow works with mouse and keyboard.
- [ ] `ChatApp` and `FilePicker` are generic (props for conversations, messages, files, callbacks).
- [ ] `score.test.ts` covers each row.

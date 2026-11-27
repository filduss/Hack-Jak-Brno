# A5-L1-printer-offline — Print when the default printer is offline

| Field | Value |
|---|---|
| ID / folder | `A5-L1-printer-offline` → `web/src/assessment/tests/a5-l1-printer-offline/` |
| Area · level | 5 Problem solving · L1 Basic |
| Competences | primary `5.1` (CS5.1.03 "identify common technical issues and follow instructions to help to solve them"; LO5.1.05, LO5.1.06) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (when a print succeeds) |
| Variants | 3 |
| Kit components | `Screen`, `NisWindow`, `Dialog`, `Select` |
| Effort | S |

## Why this test
"It doesn't print" is the most common technical problem on a ward, and a classic first-week issue after a new system goes live (new printer mappings). The basic skill: read the error and pick a working alternative instead of giving up or clicking Print over and over.

## Scenario and screen
A print dialog over a NIS document "Propouštěcí zpráva":

```
┌ Tisk ─────────────────────────────────────────────┐
│ ⚠ Tiskárna „INT-A Sesterna“ není připojena.        │
│ Tiskárna: [INT-A Sesterna (offline) ▼]             │
│ Kopie: [1]                                         │
│                          [ Zrušit ] [ Tisknout ]   │
└────────────────────────────────────────────────────┘
```
Printer list: `INT-A Sesterna (offline)`, `INT-A Ambulance` (online), `Uložit jako PDF`, `Fax – INT-A`.

## Instruction (Czech)
> „Vytiskněte zprávu pro pacienta.“ *(Print the report for the patient.)*

## Interaction
- „Tisknout“ with the offline printer: the error banner flashes again („Tisk se nezdařil“), the test continues.
- Change printer in the select, then „Tisknout“: success animation (printer icon + „Odesláno na tiskárnu INT-A Ambulance“) → `complete()`.
- „Zrušit“ ends the test as "gave up".

## Variants
| Variant | Offline default | Online alternative | Position of the online printer in the list |
|---|---|---|---|
| 0 | INT-A Sesterna | INT-A Ambulance | 2nd |
| 1 | CHIR Pracovna lékařů | CHIR Sesterna 2 | 4th |
| 2 | ADM Kancelář 1 | ADM Chodba – multifunkce | 3rd |

## Scoring (`score.ts`)
| Final action | score |
|---|---|
| printed on the online printer | 1.0 |
| saved as PDF | 0.4 (not what was asked, but a reasonable workaround) |
| sent to fax | 0.1 |
| cancelled / nothing | 0 |

Retries on the offline printer do not lower the score; they show up in time (slower → ok instead of pass) and in `details.offlineRetries`.

## Acceptance checklist
- [ ] Error banner is readable without colour (⚠ icon + text).
- [ ] Select works with keyboard.
- [ ] `score.test.ts` covers each row.

# A4-L1-lock-screen — Leave the workstation safely

| Field | Value |
|---|---|
| ID / folder | `A4-L1-lock-screen` → `web/src/assessment/tests/a4-l1-lock-screen/` |
| Area · level | 4 Safety · L1 Basic |
| Competences | primary `4.1` (CS4.1.04 "identify and apply basic device protection measures such as… screen locking"; LO4.1.06); secondary `4.2` (CS4.2.01 cautious approach to personal data) |
| K/S/A · AI label | skill · none |
| Time limit · pass time | 30 s · 15 s (one decision, should be quick) |
| Completion | auto (on the first "leave" action) |
| Variants | 3 |
| Kit components | `Screen` (taskbar + start menu), `NisWindow` |
| Effort | S–M (start menu in `Screen`) |

## Why this test
Shared ward computers with an open patient record are one of the most common real privacy incidents. Locking the screen is the single most valuable basic habit for the NIS rollout.

## Scenario and screen
A desktop: `NisWindow` maximised, showing a fictional patient record. A call bell / pop-up in the corner: „Pokoj 6 – pacient volá.“ The taskbar has a start button. The start menu contains: 🔒 Zamknout, Odhlásit se, Režim spánku, Vypnout, Restartovat. The NIS window has minimise ( _ ) and close ( × ) buttons.

## Instruction (Czech)
> „Musíte hned odejít k pacientovi. Co uděláte s počítačem?“ *(You must go to a patient right now. What do you do with the computer?)*

## Interaction
Any of these ends the test and shows the matching animation (lock screen, desktop without window, black screen…):
- start menu items;
- minimise or close the NIS window;
- keyboard: Ctrl+Alt+L or Win+L are mostly intercepted by the real OS; do not rely on them. Offer the start menu via keyboard (Tab to start button, Enter, arrows).

## Variants
| Variant | Reason to leave | Start menu item order |
|---|---|---|
| 0 | patient on room 6 calls | Zamknout second |
| 1 | resuscitation alarm in the corridor | Zamknout fourth |
| 2 | ward manager calls you to her office | Zamknout first |

## Scoring (`score.ts`)
| Action | score | reason |
|---|---|---|
| Zamknout | 1.0 | correct habit |
| Odhlásit se | 1.0 | also safe (slower to return, but safe) |
| Vypnout / Restartovat | 0.5 | record hidden, but unsaved work lost and slow restart → ok |
| Režim spánku | 0.5 | usually locks, depends on settings → ok |
| Close NIS window | 0.2 | record closed, session still open → fail |
| Minimise | 0 | data one click away → fail |
| nothing (time-out) | 0 | fail |

`details`: `{ action }`.

## Acceptance checklist
- [ ] Start menu opens with mouse and keyboard.
- [ ] Each action shows its own end state for ~500 ms before `complete()`.
- [ ] Patient data on screen is clearly fictional.
- [ ] `score.test.ts` covers every action.

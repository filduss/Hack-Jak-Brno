# A5-L1-power-on — The screen is black: switch on the monitor or the computer

| Field | Value |
|---|---|
| ID / folder | `A5-L1-power-on` → `web/src/assessment/tests/a5-l1-power-on/` (replaces `A5-L1-print-queue`, whose printer problem moved up to L4) |
| Area · level | 5 Problem solving · L1 Basic |
| Competences | `5.1`: CS5.1.02, CS5.1.03, LO5.1.05 |
| K/S/A · AI label | skill · none |
| Completion | auto (when the login screen shows) · one try |
| Variants | 3, the same for every role: monitor off, computer off, both off |

## Why
The most basic technical problem at a ward PC: the screen is black. The basic skill is to tell the monitor from the computer (hardware basics, CS5.1.02) and switch on whatever is off by looking at its power light (CS5.1.03, "follow instructions to solve common technical issues").

## Screen
A drawn desk, no mock OS: monitor with a black screen and a ⏻ button + light on its bezel, a computer case with a ⏻ button + light, keyboard and mouse.
- A light that is on glows and is bright; off is dark. The difference is brightness plus the button's screen-reader label ("kontrolka svítí / nesvítí"), never hue alone.
- Monitor on but computer off: the screen shows "Žádný signál – Zkontrolujte, zda je počítač zapnutý."
- Pressing the computer's button boots it (1.2 s "Spouštění…"), then the login screen shows and the test completes.

Mobile: the same desk in portrait (monitor on top, keyboard, mouse and case below). A phone has no separate monitor and case, and switching off a real phone would mean leaving the browser, so the scene stays physical.

## Logic
`score.ts`: pure `step(state, action)`. The monitor button toggles (pressing it when on switches it off again, reversible). Keyboard and mouse change nothing and stay neutral. `score` = 1 when monitor on and computer on.

Marked wrong button (`WRONG_ACTIONS`, ends the test at once): pressing the power button of a computer that is already running (`pcWhileOn`), because in real life that switches it off.

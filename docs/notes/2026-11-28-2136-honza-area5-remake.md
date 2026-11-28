# Area 5 remade: power on, helpdesk ticket at L3, printer trouble at L4
**Who:** Honza · **When:** 2026-11-28 21:36 · **Type:** decision

**Context:** The team wanted a different area 5 ladder. L1 (stuck print queue) was too much for the most basic level. The helpdesk ticket at L4 had two jobs at once (pick the facts, choose the urgency). NIS-won't-load at L3 overlapped with both as a diagnosis task.

**Options:** keep the four tests and retune them, or rebuild the ladder around what the team asked for: a physical "black screen" at L1, the ticket without urgency at L3, the printer problem grown into the hardest test. We chose the rebuild.

**Outcome:**
- **L1 `A5-L1-power-on`** (new). The screen is black. Variants: monitor off, computer off, both off. Fix: press ⏻ on what is off, judged by its light and the monitor's "Žádný signál". Basic 5.1: hardware basics (CS5.1.02) and common issues (CS5.1.03). The phone shows the same desk in portrait: a phone has no separate monitor and case, and switching off the real phone would leave the test.
- **L2 `A5-L2-adjust-setting`** unchanged.
- **L3 `A5-L3-helpdesk-ticket`** (was L4). Same facts and scoring rule, without the urgency. Advanced 5.1 "help others diagnose" fits it better than highly advanced did.
- **L4 `A5-L4-printer-trouble`** (from the old L1 print queue). There is no notice pointing at the queue any more, and the cause varies: a stuck job (cancel it), a paused printer (Pokračovat v tisku), or the job sent to another ward's offline printer (print again on the right printer). The person must read the printers' states and choose the fix: complex troubleshooting (CS5.1.10).
- `A5-L3-nis-wont-load` is dropped (folder deleted, it stays in git history). Its network/clock diagnosis is the dead end of this ladder: too close to L4 as a "find the cause" task.
- L4 also records whether the original job still waits on the other ward's printer (`leftoverOther`, client-side detail only). "Podrobně" then suggests cancelling it, because it would print a patient document on another ward. It does not change the result, so the task stays "make it print".

**Consequences:**
- Three IDs changed: `A5-L1-print-queue`, `A5-L3-nis-wont-load` and `A5-L4-helpdesk-ticket` are gone. Old answers in a database keep their raw ID and fall back to it as a label, as in the 20:06 remake. Production was not reseeded; whoever deploys decides.
- Area 5 now measures 5.2 only at L2, as before.
- Nothing new is stored on the server (still test id, outcome, duration), so `/privacy` is unchanged.
- Built on the one-try engine (`docs/notes/2026-11-28-2124-honza-one-try-no-points.md`, merged while this was in progress): no help, no retry, marked wrong buttons end a test. L1 marks only pressing a running computer's power button (in real life it switches it off). Keyboard, mouse and switching the monitor off again stay neutral, because trying the mouse first is sensible. L4 marks restart, Zrušit všechny, cancelling your own job on the ward printer, pausing a ready printer, printing to the offline printer, Uložit and Kopírovat. Cancelling your own job on the other ward's printer stays neutral: it is the housekeeping "Podrobně" recommends. L3 has no marked buttons.
- Still to do: hand-test L4 with someone new. Printing to the offline printer from the pre-filled dialog is now an instant fail in the `wrongPrinter` variant. Watch whether that feels harsh.

**Pitch angle:** "Level 1 is: the screen is black, what do you switch on? Level 4 is the same printer that doesn't print, but now you have to find out why."

# Stage 1 "Warm-Up" replaces the adaptive run on /assessment (for now)
**Who:** Jakub · **When:** 2026-11-28 10:43 · **Type:** decision

**Context:** The mock-PC tests on `/assessment` start at a level people with no computer experience cannot reach. We need a first category of the test built for them (`docs/stages.md`).
**Options:**
- Put Stage 1 before the existing adaptive tests: the full flow keeps working, but the two UIs are mixed mid-run.
- Run only Stage 1 on `/assessment` (chosen): Stage 1 can get its UI right first; the tests stay on `/assessment/dev`.
- Score and store Stage 1 Steps: rejected for now, not requested. It would need catalogue entries, a server action and a `/privacy` update.
**Outcome:**
- Naming: a **Stage** is a category of the test; a **Step** is one task inside it.
- Stage 1 = 5 Steps from `docs/stages.md`: hover a patient card, pick a radio option, two checkboxes plus a dropdown, click into a field and type a code, scroll a box and drag a badge. Each Step moves on once it is done correctly. There are no timers, countdowns or error messages.
- Shared layout `web/src/assessment/stages/StageLayout.tsx`: white page, segmented progress bar, task centred at the top, content centred below, large type, and the page never scrolls. Only Stage 1 uses it. `TestFrame` keeps its own header.
- Every interaction has a tap and keyboard path: the hover Step also reveals on tap or focus, and the drag Step reuses `mock-os/drag.tsx` (drag, or pick then place).
**Consequences:** The real flow no longer submits answers or finishes the attempt. `/results` and admin show only seeded data until a later Stage saves again. A reload restarts Stage 1. Nothing new is stored, so `/privacy` is unchanged.
**Pitch angle:** "The first minute meets people where they are: one big action per screen, the basic mouse and keyboard moves the new NIS will need."

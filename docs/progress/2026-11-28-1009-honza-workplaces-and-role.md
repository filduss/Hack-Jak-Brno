# Real workplace list and a stored position group
**Who:** Honza · **When:** 2026-11-28 10:09 · **Area:** backend

**Done:** The workplace step lists the organisers' 10 workplaces. The intro screen asks "Jaká je vaše pozice?" with exactly three choices (Lékařské / Nelékařské / Administrativní pozice); "Začít" saves it to `Attempt.role` through the new `chooseRole` server action before the tasks start, and the screen is preselected after a reload or retake. Checked in a real browser run (phone width): options correct, "Začít" disabled until a choice, `role = nonmedical` row in `dev.db`, no console errors. 255 tests pass (new: `roles.test.ts`), typecheck and lint clean.
**Why this way:** Decision, alternatives and privacy notes in [the note](2026-11-28-1009-honza-workplace-list-and-role-stored.md).
**Blockers / risks:** A hand-made test round (code SSSS) still points at the old "Dětská nemocnice", so that workplace stays in the picker locally until that round is deleted in /admin. Role is stored but not shown anywhere yet.
**Next:** If wanted, an admin view per position group (needs the same group-size suppression).

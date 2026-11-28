# Wiring the 20 tests into the real /assessment flow
**Who:** Honza · **When:** 2026-11-28 08:39 · **Type:** decision

**Context:** The 21 tests and the adaptive runner only ran on the dev pages (no DB). The real flow still showed 5 placeholder tasks; results and admin scored the old `correct/wrong` format.
**Options:**
- Save each test as it finishes and resume after a reload: needs the staircase state rebuilt from the DB; more code for a 5-minute run.
- Save the whole run once at the end (chosen): one server action, one transaction; a reload simply starts the run again.
- Keep Level 0 inside the runner vs keep `/check`: kept `/check` (already server-tracked, admin counts "not passed" from it); the runner gets `skipGate`.
**Outcome:**
- `Answer` gets `seq` (order in the attempt); unique per (attempt, seq), because the staircase can show the same test twice (L2 → L3 fail → L2). Migration keeps old rows.
- Stored per shown test: order, test id, area, primary competence, level (`basic` … `highly_advanced`), outcome (`pass/ok/fail`, help penalty already applied), duration. Not stored: variant, role, help use, clicks, details (data minimisation).
- Scoring replays stored answers through the engine's own `estimateArea`, so the screen and the server use one plain rule. Old outcomes still map (`correct`→pass, `partially_correct`→ok, else fail).
- Role is picked on the intro only to word the tasks; it never leaves the browser.
- Removed the runner's `localStorage` "gate passed" flag: it contradicted "Level 0 every run" on shared computers.
- Runner header now uses the same area names as results and admin.
**Consequences:** `npm run db:migrate` or `npm run setup` (applies the migration) then `npm run db:seed`: the seed now walks the real staircase, so demo data looks like real runs. `/privacy` now names duration and says the profession is not stored. Role-based recommendations (brief) are still open: the role would have to be stored, which needs a decision note first.
**Pitch angle:** "Adaptive: 10–15 short situations instead of a 60-question quiz; the same transparent rule scores you on screen and in the aggregate."

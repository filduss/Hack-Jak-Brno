# A run is never resumed: every interruption restarts at Level 0
**Who:** Honza · **When:** 2026-11-28 13:59 · **Area:** frontend

**Done:** Bug: the Level 0 pass was kept on the server for the session, and an unfinished run was resumed. So entering the code again, reloading, or using the back button skipped Level 0 and often the workplace screen too. Now every run goes Level 0 → workplace → position → tasks, whole and in order. Entering the code, "Odejít", reload, back button, a new tab or a typed address all drop the unfinished run (its attempt is deleted; it has no answers yet) and start again at Level 0. Finished runs, results and "not_passed" counts stay. Checked in a browser with 10 scenarios (Playwright, local dev).
**Why this way:** The server can't tell a reload from the first visit, so each step hands the next one a one-time pass held in the tab's memory only (`web/src/app/run-gate.tsx`): no cookie, no storage, nothing new stored. A page opened without its pass calls `restartRun`. Server side, `abandonRun` (`web/src/lib/session.ts`) is used by code entry, logout and `restartRun`. Gotcha: Next 16 keeps left pages mounted but hidden (React Activity) and brings them back with their old state, so the gate treats each showing as a new visit.
**Blockers / risks:** none
**Next:** deploy by hand (CLAUDE.md: deploys are manual only).

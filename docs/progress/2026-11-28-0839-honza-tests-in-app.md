# The 20 tests run in the real assessment
**Who:** Honza · **When:** 2026-11-28 08:39 · **Area:** frontend

**Done:** `/assessment` (code `DEMO` → Level 0 → workplace) now runs the adaptive task engine with all 20 tests instead of placeholders. At the end the run is saved (`submitAssessment`), `/results` shows the 5 area levels from the DB (4-step meter up to Highly advanced, "orientační výsledek" for low-confidence areas), and admin aggregates use the same scoring. Checked with a full browser run: 10 tests, results, retake back to Level 0, no console errors. 253 unit tests pass.
**Why this way:** `docs/notes/2026-11-28-0839-honza-tests-in-real-flow.md`
**Blockers / risks:** a reload mid-run restarts the run (by design). Existing dev DBs need the new migration (`npx prisma migrate deploy`, then `npm run db:seed`).
**Next:** readiness pulse; role-based recommendations (needs a decision on storing role).

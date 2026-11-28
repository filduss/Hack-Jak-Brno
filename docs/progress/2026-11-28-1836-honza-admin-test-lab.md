# Admin test lab (Zkušební testy)
**Who:** honza · **When:** 2026-11-28 18:36 · **Area:** frontend

**Done:** Admin nav → Náhledy → "Zkušební testy" (`/admin/tests`) lists all 21 tests; each opens full screen at `/admin/tests/<id>` with live hidden points, time, pass deadline, help and further tries, then the result. Restart, next variant, next test, role and computer/phone switches. Nothing is stored. Checked in headless Chrome: points tick (91 at 8.5 s), help → skip shows "Nesplněno · Přeskočeno · 0 bodů", phone preview renders, no console errors; `vitest` 354/354.
**Why this way:** `docs/notes/2026-11-28-1836-honza-admin-test-lab.md`
**Blockers / risks:** none
**Next:** optionally a full adaptive run in admin (port of `/assessment/dev/run`).
**Pitch angle:** The team tunes the hidden scoring on the real tests without a single try reaching the data.

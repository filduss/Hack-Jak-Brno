# Several workplaces can be ticked
**Who:** Jakub · **When:** 2026-11-28 16:40 · **Area:** backend

**Done:** `/workplace` uses checkboxes. All ticked workplaces are stored (`AttemptWorkplace`), and admin summaries and EMRAM stages count a person in each of them.
**Why this way:** docs/notes/2026-11-28-1640-jakub-several-workplaces.md
**Blockers / risks:** `src/lib/pdf/round-pdf.test.ts` (3 tests) fails on Windows: "file not found (searched at C:\round-report.typ)". It is unrelated to this change (a teammate's PDF code). Not yet clicked through in a browser.
**Next:** run the flow with 2 workplaces, then check the admin round view.

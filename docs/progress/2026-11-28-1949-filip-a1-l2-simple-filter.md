# A1-L2 is now a one-click "Typ" filter
**Who:** Filip · **When:** 2026-11-28 19:49 · **Area:** frontend

**Done:** A1-L2 shows a full shared file list with a "Typ" filter (Vše + two options). The asked type solves the task; the other type, or clicking the search field above, ends it quietly ("Pokračujeme dalším úkolem", no retry). Desktop and mobile both rebuilt; result texts and the admin test lab know the new `wrong` end. Typecheck, lint and all 344 tests pass.
**Why this way:** The old search + Stav + Typ + Řadit version was too hard for L2; see docs/notes/2026-11-28-1949-filip-a1-l2-simple-filter.md.
**Blockers / risks:** Not clicked through in the browser yet.
**Next:** Try it in the admin test lab on desktop and phone width.

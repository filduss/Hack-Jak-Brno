# Admin mobile view
**Who:** honza · **When:** 2026-11-28 14:41 · **Area:** frontend

**Done:** Every admin page (overview, round, new/edit round, stages, questionnaire preview) works on phones and tablets. The wide tables become cards below 1024 px, the top bar sticks with an overlay menu, and share bars, paddings and stage jump links fit small screens. Built on the stages redesign from `main` (`ad64a2c`).
**Why this way:** `docs/notes/2026-11-28-1441-honza-admin-mobile.md`; plan in `plans/admin-mobile.md`.
**Blockers / risks:** none. Checked: typecheck, lint, 321 tests pass, no sideways page scroll at 390/768/1024/1366 px, tables unclipped at 1024 px, menu closes on outside tap.
**Next:** Review on a real phone; commit together with the side panel navigation.
**Pitch angle:** Results readable on a phone between shifts, without losing a single number.

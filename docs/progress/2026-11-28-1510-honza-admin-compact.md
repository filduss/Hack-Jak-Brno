# Compact admin with folding sections
**Who:** Honza · **When:** 2026-11-28 15:10 · **Area:** frontend

**Done:** Admin pages open with the key message and keep the rest in native `<details>` folds with teasers. Overview, ended round (focus cards, Oblasti, Pracoviště, Zpětná vazba, Mentoři), stages page and questionnaire preview are folded. "Rozbalit vše" works on the round and stages pages, and everything unfolds for print. Navigation folds older ended rounds.
**Why this way:** Native `<details>` needs no JS and is accessible; see `docs/notes/2026-11-28-1510-honza-admin-compact.md`.
**Blockers / risks:** none. Checked with tsc, eslint, prettier (120), `npm test` (329 pass) and Playwright screenshots at 390 and 1366 px: no horizontal overflow, "Rozbalit vše" and the `beforeprint`/`afterprint` handlers work. Not checked in the browser: the "Starší průzkumy" nav fold (local data has only 2 ended rounds) and a round with suppressed feedback (teaser logic is in code only).
**Next:** Look at it on a real phone; run `/judge` at the next checkpoint. Nothing committed or deployed.
**Pitch angle:** The answer is in the first screen; the method is one click away.

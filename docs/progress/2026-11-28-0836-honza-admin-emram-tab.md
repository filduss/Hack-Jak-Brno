# Admin tab with readiness stages 0–7
**Who:** honza · **When:** 2026-11-28 08:36 · **Area:** frontend

**Done:** `/admin/stages` (tab "Stupně připravenosti" next to Přehled) shows, for an ended round, the hospital's stage with a ladder and what is missing for the next stage, how many workplaces sit on each stage, and a workplace table sorted from the lowest stage. Small groups show "Méně než 5 odpovědí, skryto"; no respondent counts. The rule is pure code in `web/src/lib/emram/` with 25 tests. The seed's newest ended round now shows stages 0–6, hospital stage 2.
**Why this way:** see `docs/notes/2026-11-28-0836-honza-emram-readiness-stages.md`. The plan assumed one flat pool of results; with survey rounds only ended rounds may show results, so the tab works per ended round.
**Blockers / risks:** thresholds are our proposal (ask the mentor). Not checked by eye at 375 px (headless Chrome would not go that narrow); the table scrolls in its own box by design. After pulling, run `npm run db:seed`.
**Next:** run `/judge admin EMRAM tab`; confirm thresholds and the "EMRAM" wording with Filip; optional hospital-wide trend.
**Pitch angle:** same ladder as EMRAM, applied to people instead of systems, aggregated, never about individuals.

# Admin survey rounds: Typst PDF export and print
**Who:** honza · **When:** 2026-11-28 15:06 · **Area:** frontend

**Done:** Added **Export do PDF** and **Vytisknout** to `/admin/rounds/[id]`, backed by an authenticated `/admin/rounds/[id]/pdf` route compiling `src/lib/pdf/round-report.typ` via `@myriaddreamin/typst-ts-node-compiler` with bundled Czech fonts (`Noto Sans`, `DejaVu Sans Mono`) and the `myska.svg` logo. Ended rounds export a full multi-page management report (KPIs, DigComp 3.0 areas + previous-round comparison, 0–7 readiness ladder, all DigComp priority cards, workplace heatmap, questionnaire summary and IT mentors); planned/running rounds export a 1-page staff noticeboard handout with the round code and privacy rules. Polished `@media print` styles so `Ctrl+P` and mobile fallback printing also include the logo header, expanded recommendations and tables.
**Why this way:** `docs/notes/2026-11-28-1506-honza-admin-rounds-pdf-and-print.md`.
**Blockers / risks:** none.
**Next:** Try the PDF export and print flow in the live demo walkthrough.
**Pitch angle:** Leadership gets a ready-to-share, DigComp-cited PDF briefing right from the admin dashboard, and head nurses can print the round's access-code sheet for the ward noticeboard in one click.

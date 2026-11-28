# DigComp 3.0 graphs for results and admin
**Who:** Honza · **When:** 2026-11-28 21:59 · **Area:** frontend

**Done:** Added zero-dependency, WCAG-accessible DigComp 3.0 visualizations across the user post-test result views and all three main admin views:
- User `/results` (`Stručně` & `Podrobně`): `DigCompWheel` (5 competence sectors × 4 concentric proficiency rings, NIS target ring, optional previous-attempt marker, clickable jump to each area).
- Admin `/admin` Overview & `/admin/rounds/[id]`: `DigCompRadar` showing `%` at target level (`Středně pokročilá` or higher) vs. previous round, paired on `/admin/rounds/[id]` with `AreaDistributionChart` (5-level 100 % stacked breakdown per area).
- Admin `/admin/stages`: `DigCompRadar` comparing hospital area attainment against the next EMRAM-inspired stage threshold.
**Why this way:** Pure Server Components in SVG/CSS using existing `globals.css` tokens keep dependencies minimal (NIS2), work without JS, print cleanly, and preserve all `MIN_GROUP_SIZE` privacy guarantees (`docs/notes/2026-11-28-2159-honza-digcomp-graphs.md`).
**Blockers / risks:** none
**Next:** Visually inspect seeded demo rounds in the browser and consider mirroring the DigComp radar in the Typst PDF report if desired.
**Pitch angle:** Makes DigComp 3.0 immediately legible at a glance for both hospital staff and management.

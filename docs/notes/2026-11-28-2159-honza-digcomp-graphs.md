# DigComp 3.0–inspired graphs on results and admin screens
**Who:** Honza · **When:** 2026-11-28 21:59 · **Type:** decision

**Context:** Both the post-test user results screen (`/results`) and the admin views (`/admin`, `/admin/rounds/[id]`, `/admin/stages`) showed only flat horizontal meters or single-area trend columns, without a holistic 5-area DigComp 3.0 visual profile.
**Options:**
- (a) Add a client-side charting library (Chart.js / Recharts / ECharts): adds bundle weight, client hydration, and third-party dependencies contrary to NIS2 minimal-dependency rules.
- (b) Pure Server-Component SVG + CSS graphs using existing `globals.css` tokens (chosen).
**Outcome:** (b). Built three pure Server Components sharing a deterministic polar geometry helper (`digcomp-chart-geometry.ts`):
1. `DigCompWheel` (`web/src/components/digcomp-wheel.tsx`) on `/results` (both `Stručně` and `Podrobně`): 5 numbered DigComp 3.0 sectors × 4 concentric proficiency rings, dashed NIS target ring (`Středně pokročilá`), optional dashed arc for the previous attempt, and clickable `<a href>` sector links.
2. `DigCompRadar` (`web/src/components/digcomp-radar.tsx`) on `/admin` Overview, `/admin/rounds/[id]`, and `/admin/stages`: 5-spoke `0–100 %` DigComp 3.0 profile with optional previous-round polygon and optional EMRAM target threshold circle.
3. `AreaDistributionChart` (`web/src/app/admin/area-distribution-chart.tsx`) on `/admin/rounds/[id]`: 100 % stacked horizontal bar chart across all 5 DigComp 3.0 proficiency levels per area.
**Consequences:** Zero new dependencies, works without JavaScript, prints cleanly, keeps `MIN_GROUP_SIZE` suppression and aggregate-only guarantees intact, and requires no schema or `/privacy` changes.
**Pitch angle:** Every employee sees their own DigComp 3.0 competence wheel, and management sees the hospital's 5-area DigComp profile against both prior rounds and EMRAM readiness targets.

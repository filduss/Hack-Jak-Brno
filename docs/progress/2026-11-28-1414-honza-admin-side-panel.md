# Admin side panel navigation
**Who:** honza · **When:** 2026-11-28 14:14 · **Area:** frontend

**Done:** All admin pages have a side panel with Výsledky (Přehled, Stupně připravenosti), Náhledy (Dotazník po testu) and Průzkumy (Nový průzkum + every round with status and dates), and Odhlásit at the bottom. Below 1280 px the panel becomes a "Nabídka" menu in the top bar. The round tab row (`tab-strip.tsx`) is removed.
**Why this way:** `docs/notes/2026-11-28-1414-honza-admin-side-panel.md`.
**Blockers / risks:** none. Checked with screenshots at 1366, 1280, 1024 and 390 px; typecheck and lint pass.
**Next:** Show the panel to the team; check it with a screen reader (landmark "Správa", groups labelled).
**Pitch angle:** Results, previews and survey management are separated at a glance.

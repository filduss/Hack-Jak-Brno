# Live demo on Vercel: https://myska.vercel.app
**Who:** honza · **When:** 2026-11-28 10:41 · **Area:** infra

**Done:** The app runs at https://myska.vercel.app on Neon Postgres (Frankfurt), seeded with the synthetic data. Checked in a headless browser: code `DEMO` creates a session and opens `/check`; `/admin` with the production password shows the seeded rounds and aggregates. Local dev is unchanged (SQLite, `npm run setup`), and the 255 unit tests and a local build pass.
**Why this way:** see `docs/notes/2026-11-28-1041-honza-vercel-neon-sqlite-local.md` (one schema, provider by `DATABASE_URL`, `db push` on deploy, Neon over WebSocket).
**Blockers / risks:** Only Honza's Vercel account can deploy. The free Neon DB sleeps, so the first request after a pause is slow. Before the pitch, run `npm run db:seed:prod` so the demo rounds' dates are fresh, then open the site once to wake the DB up.
**Next:** Teammates who want to deploy ask Honza for access or ask him to run `npx vercel@latest --prod`.
**Pitch angle:** Everything runs in the EU, on synthetic data, with zero trackers.

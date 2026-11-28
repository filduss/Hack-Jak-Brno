# Deploy on Vercel + Neon Postgres, SQLite stays for local dev
**Who:** honza · **When:** 2026-11-28 10:41 · **Type:** decision

**Context:** We need a public demo URL for the jury. Vercel's filesystem is read-only and resets, so SQLite can't hold data there. Production needs Postgres; teammates should not lose zero-setup local dev.
**Options:**
- Postgres everywhere (local Postgres or a shared Neon dev branch): one code path, but every teammate needs a DB URL and internet, and the SQLite migration history would be squashed.
- Two hand-kept schemas: keeps SQLite, but every model change done twice and they drift.
- **One schema, provider picked by `DATABASE_URL`** (chosen): `schema.prisma` stays SQLite and is the only one edited; `npm install` generates `schema.postgres.prisma` (only the provider differs); `prisma.config.ts` and `src/lib/db-adapter.ts` pick the schema and driver from the URL.
**Outcome:** Vercel project `myska` (Hobby), Neon free DB `myska-db`, both in Frankfurt (`fra1` / `aws-eu-central-1`), per the EU-hosting rule in CLAUDE.md. Postgres has no migration history: each deploy runs `prisma db push`, which refuses destructive changes, so a data-losing schema change fails the deploy instead of dropping data. Neon is reached through its serverless driver (WebSocket on 443), because the hackathon Wi-Fi blocks port 5432 and Neon recommends it for serverless anyway.
**Consequences:**
- Schema must stay provider-neutral: no `@db.*` types, no `mode: "insensitive"`, no raw SQL.
- Deploys go through the Vercel CLI from Honza's account (`npx vercel@latest --prod` in `web/`). Cut: GitHub auto-deploy (repo belongs to filduss; Hobby can't connect it from another account) and preview deploys (they would share the production DB).
- Vercel keeps short-lived request logs (may include IP addresses) on its side; the app itself stores none. `/privacy` now says so. Vercel Analytics / Speed Insights stay off (no trackers).
- Real use still needs hospital/EU infrastructure and a DPIA; this deployment is demo-only with synthetic data.
**Pitch angle:** The demo runs entirely in the EU (Frankfurt), on synthetic data, with zero trackers, and the same code runs locally on a single SQLite file, so it's easy to move onto hospital servers.

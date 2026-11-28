# Myška — web app

Next.js 16 (React 19, TypeScript, App Router, Tailwind 4) + Prisma 7 + SQLite locally / Postgres (Neon) in production. One process serves both the UI and the server code that talks to the database.

## Run

```bash
cd web
npm run setup   # npm install (+ prisma generate), apply migrations, seed synthetic data
npm run dev     # http://localhost:3000
```

`.env` is optional: without it the DB is `web/dev.db`. To change it, `cp .env.example .env`.

## Try it

| What | Where |
|---|---|
| Employee flow | http://localhost:3000, code `DEMO` (running demo round; `npm run db:seed` recreates the demo rounds) |
| Test sandbox (any test, variant, role, help; dev only) | http://localhost:3000/assessment/dev |
| Full adaptive run of the new tests (no DB; dev only) | http://localhost:3000/assessment/dev/run |
| Admin (survey rounds + aggregates) | http://localhost:3000/admin, password `digitalready` in dev, or `ADMIN_PASSWORD` from `.env` (required in production) |

## Where things live

| Path | What |
|---|---|
| `src/app/` | Screens: `/` code, `/check` Level 0, `/workplace`, `/assessment`, `/results`, `/closed` (round ended mid-way), `/courses`, `/privacy` |
| `src/app/admin/` | Admin: `/admin` overview across rounds, `/admin/rounds/[id]` one tab per round, `new` and `[id]/edit` forms |
| `src/app/actions.ts` | Server actions for the employee flow (every one re-reads the session) |
| `src/lib/session.ts` | Session cookie and flow routing: which step a participant may see |
| `src/lib/config.ts` | Thresholds: Level 0 time limit, `MIN_GROUP_SIZE`, code alphabet (task-engine thresholds: `src/assessment/config.ts`) |
| `src/lib/rounds.ts` | Survey round status and dates in Prague time (pure) |
| `src/lib/round-results.ts` | Loads a round's aggregated results for admin |
| `src/lib/aggregate.ts` | Admin aggregation with small-group suppression (pure) |
| `src/assessment/engine/` | Task engine (pure, unit-tested): outcome, area estimate, staircase, variants |
| `src/assessment/tests/` | The 21 interactive tests, one folder each (`definition`, `variants`, `score`, `Component`); `registry.ts` lists them, `catalogue.ts` is the server-safe copy of their id/area/level/competence (a unit test keeps both in sync) |
| `src/assessment/mock-os/` | Fake-PC kit the tests are built from; `shell/` has `TestFrame`, `AssessmentRunner`, `ResultsSummary`; spec in `../plans/tests/` |
| `src/app/assessment/runner.tsx` | The real `/assessment`: the adaptive `AssessmentRunner` (Level 0 already ran on `/check`), saves the run with `submitAssessment` |
| `src/assessment/scoring.ts` | Stored answers → area levels, by replaying them through the engine's `estimateArea` (pure) |
| `src/assessment/courses.ts` | Course catalogue and recommendations (placeholders) |
| `src/components/ui.tsx` | Shared UI building blocks; design tokens are in `src/app/globals.css` |

To add a test: follow `../plans/tests/README.md`, add it to `tests/registry.ts` and `tests/catalogue.ts`. The runner picks one test per area and level. When the run ends, the server stores per shown test only: order, test id, area, competence, level, outcome (`pass`/`ok`/`fail`) and duration. A reload during the run starts it again.

Unit tests: `npm test` (vitest; engine and every test's `score.test.ts`).

## Database

| Command | What it does |
|---|---|
| `npm run db:migrate` | After editing `prisma/schema.prisma`: create and apply a migration, regenerate the client |
| `npm run db:seed` | Insert or update the synthetic seed data |
| `npm run db:reset` | Drop the DB, re-apply migrations, re-seed |
| `npm run db:studio` | Browse the data in Prisma Studio |
| `npx prisma generate` | Regenerate the client (also runs on `npm install`) |

`setup`, `db:migrate` and `db:reset` work on the local SQLite only and refuse to run when `DATABASE_URL` points at Postgres (`scripts/sqlite-only.mjs`), so nobody resets the live demo by accident.

The client is generated into `src/generated/prisma` (git-ignored). Import the shared instance from `@/lib/prisma`, only in server code (server components, route handlers, server actions), never in `"use client"` files.

### SQLite locally, Postgres in production

`DATABASE_URL` alone decides (`src/lib/db-url.ts`): `file:…` is SQLite, `postgres://…` is Postgres.

- `prisma/schema.prisma` is the only schema you edit. `npm install` (`npm run db:schema`) derives the git-ignored `prisma/schema.postgres.prisma`, which differs only in the provider; `prisma.config.ts` picks the right one.
- SQLite uses the migrations in `prisma/migrations`. Postgres has **no migration history**: each deploy runs `prisma db push`, which syncs the tables to the schema. If a change would lose data (dropped or renamed column), `db push` refuses and the deploy fails; then decide on purpose (`npx prisma db push --accept-data-loss` against production, then reseed).
- Keep the schema provider-neutral: no `@db.*` native types, no `mode: "insensitive"`, no `$queryRaw`. Anything else must work on both.
- To try Postgres locally: put the Neon URLs in `.env` (see `.env.example`), run `npx prisma generate`. Switch back the same way.

## Deploy (Vercel project `myska`, Neon Postgres in Frankfurt)

From `web/`, with the Vercel CLI logged in (`npx vercel@latest login`; the project link lives in the git-ignored `.vercel/`):

```bash
npx vercel@latest --prod        # install, prisma db push, next build; functions run in fra1 (vercel.json)
npm run db:seed:prod            # (re)seed production: workplaces + demo rounds (deletes demo rounds' answers)
```

Production talks to Neon through Neon's serverless driver (WebSocket on port 443, `src/lib/db-adapter.ts`), so seeding works even on networks that block the Postgres port 5432, like the hackathon Wi-Fi. `prisma db push` itself needs port 5432, so it runs only in the Vercel build. The free Neon database sleeps when idle; the first request after a pause can be slow or fail once, so retry.

Only deploy with `--prod`: preview deployments would use the same production database. `ADMIN_PASSWORD`, `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are set in the Vercel project (`npx vercel@latest env ls`). Do not turn on Vercel Analytics or Speed Insights (no trackers, see root `CLAUDE.md`).

## Conventions and gotchas

- **Next.js 16 has breaking changes**, see `AGENTS.md`. Read `node_modules/next/dist/docs/` before using an API you remember from older versions.
- `cacheComponents` is on. A server component that reads the DB must `await connection()` (from `next/server`) before the query and be wrapped in `<Suspense>`; otherwise the query runs at build time and the page shows stale data. See `src/app/page.tsx`.
- **Prisma 7, not 8.** `npm i prisma` currently installs an 8.0 release candidate, which has no SQLite support. Keep `prisma`, `@prisma/client`, `@prisma/adapter-better-sqlite3` and `@prisma/adapter-pg` on the same 7.x version.
- Prisma 7's `migrate dev` no longer regenerates the client; `npm run db:migrate` does both.
- Reading cookies needs a `<Suspense>` boundary too: pages keep a static shell and put the session-dependent part in an async component inside `<Suspense>` (see `src/app/results/page.tsx`).
- Privacy and UI rules for every change: root `CLAUDE.md`.
- Assessment rules (scoring, privacy, Level 0): `../.claude/agents/assessment-designer.md`.
- Synthetic data only; no real names or personal numbers in the schema or seed.

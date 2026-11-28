# Digital Ready — web app

Next.js 16 (React 19, TypeScript, App Router, Tailwind 4) + Prisma 7 + SQLite. One process serves both the UI and the server code that talks to the database.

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

The client is generated into `src/generated/prisma` (git-ignored). Import the shared instance from `@/lib/prisma`, only in server code (server components, route handlers, server actions), never in `"use client"` files.

## Conventions and gotchas

- **Next.js 16 has breaking changes**, see `AGENTS.md`. Read `node_modules/next/dist/docs/` before using an API you remember from older versions.
- `cacheComponents` is on. A server component that reads the DB must `await connection()` (from `next/server`) before the query and be wrapped in `<Suspense>`; otherwise the synchronous SQLite driver runs the query at build time and the page shows stale data. See `src/app/page.tsx`.
- **Prisma 7, not 8.** `npm i prisma` currently installs an 8.0 release candidate, which has no SQLite support. Keep `prisma`, `@prisma/client` and `@prisma/adapter-better-sqlite3` pinned to the same 7.x version.
- Prisma 7's `migrate dev` no longer regenerates the client; `npm run db:migrate` does both.
- Reading cookies needs a `<Suspense>` boundary too: pages keep a static shell and put the session-dependent part in an async component inside `<Suspense>` (see `src/app/results/page.tsx`).
- Privacy and UI rules for every change: root `CLAUDE.md`.
- Assessment rules (scoring, privacy, Level 0): `../.claude/agents/assessment-designer.md`.
- Synthetic data only; no real names or personal numbers in the schema or seed.

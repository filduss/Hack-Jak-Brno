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
| Admin (survey rounds + aggregates) | http://localhost:3000/admin, password `digitalready` in dev, or `ADMIN_PASSWORD` from `.env`. With the `ENTRA_*` variables set: Microsoft sign-in instead, see below |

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

To add a test: follow `../plans/tests/README.md`, add it to `tests/registry.ts` and `tests/catalogue.ts`. The runner picks one test per area and level. When the run ends, the server stores per shown test only: order, test id, area, competence, level, outcome (`pass`/`ok`/`fail`) and duration, plus the run's layout (`Attempt.device`: `"desktop"` | `"mobile"`). A reload during the run starts it again. Synthetic seed data (`prisma/seed.ts`) includes both desktop and phone groups in ended rounds.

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

## Sign-in with Microsoft Entra ID

Two uses of one app registration, each gated by an Entra **app role** that the hospital's IT assigns:

| Role (value) | Who | What it unlocks | Scopes asked |
|---|---|---|---|
| `Admin` (`ENTRA_ADMIN_ROLE`) | managers, NIS project team | `/admin` | `openid` (no name or e-mail) |
| `User` (`ENTRA_USER_ROLE`) | all staff | the optional IT mentor sign-up after the test (only offered to the "share" band): name and work e-mail are taken from the account instead of typed | `openid profile email` |

Without the `ENTRA_*` variables, `/admin` uses the shared `ADMIN_PASSWORD` (prototype, demo) and the mentor step shows only the typed sign-up. With them, `/admin` uses the hospital's Microsoft work accounts (the password is switched off) and the mentor step also offers "Přihlásit se účtem Microsoft". Who may do what is managed **in Entra by the hospital's IT**, not in the app: there is no user list in Myška. Code: `src/lib/entra.ts`, `src/app/admin/login/`, `src/app/admin/callback/`, `src/app/mentor/`.

**Demo shortcut:** the admin sign-in screen has a secondary "Vstoupit bez přihlášení (ukázka)" button (both modes), so the jury can open admin without a Microsoft account. It is hard-coded on (`demoLoginEnabled()` in `src/lib/admin.ts`): anyone with the link gets admin. Synthetic-data demo only; turn it off before any real use.

**Just show the button (no tenant):** put these placeholders in `web/.env` and restart `npm run dev`. `/admin` then shows "Přihlásit pracovním účtem"; clicking it ends on "Přihlášení se nedokončilo", because Microsoft does not know this app. While they are set the admin password is off, so delete the three lines to get back into admin with `digitalready`. Never set placeholders in Vercel: production admin would be locked.

```bash
ENTRA_TENANT_ID="00000000-0000-0000-0000-000000000000"
ENTRA_CLIENT_ID="00000000-0000-0000-0000-000000000000"
ENTRA_CLIENT_SECRET="placeholder-not-a-real-secret"
```

**Real sign-in with our test tenant:** Filip set up a free test Entra tenant (mock accounts only, never real staff or data). Ask Filip for its three `ENTRA_*` values for your `web/.env`; the client secret is not in the repo. Ready-made mock account with the `Admin` role:

| Account | Password | Result |
|---|---|---|
| `demo@filipkolar92seznam.onmicrosoft.com` | `TotoNeniReal1` | gets into admin |

To try the mentor sign-in, the test account also needs the `User` role (or keeps `Admin`, which counts too); reach the questionnaire with a strong result ("share" band) and choose "Přihlásit se účtem Microsoft". Use a private browser window, otherwise Microsoft reuses the previous sign-in. To show the jury the refusal, sign in with an account that has no role in Enterprise applications → Myška → Users and groups: it lands on "Do správy zatím nemáte přístup".

What IT does once in the Microsoft Entra admin center (entra.microsoft.com):

1. **App registrations → New registration.** Name `Myška`, "Accounts in this organizational directory only", redirect URI type **Web**: `https://<host>/admin/callback`. Then under **Authentication** add the Web redirect URIs `https://<host>/mentor/callback` and `https://<host>/mentor/done` (the second is where Microsoft returns after signing the mentor out again). For development add the same three paths on `http://localhost:3000`.
2. **Certificates & secrets → New client secret.** The value goes to `ENTRA_CLIENT_SECRET`. Set a reminder: it expires.
3. **App roles → Create app role** twice, allowed member types *Users/Groups*: display name `Admin`, value `Admin` (or another value, then set `ENTRA_ADMIN_ROLE`); and display name `User`, value `User` (or set `ENTRA_USER_ROLE`).
3b. **API permissions:** Microsoft Graph → Delegated → `openid`, `profile`, `email` (usually there by default), then **Grant admin consent**, so staff are not asked to consent themselves. Only the mentor sign-in uses `profile` and `email`.
4. **Enterprise applications → Myška → Properties → Assignment required = Yes.** Then people without an assignment cannot even sign in to the app.
5. **Enterprise applications → Myška → Users and groups → Add.** Choose the people (or better, one group such as "Myška správci") and the role `Admin`. Add a second assignment: a group of all staff (e.g. a dynamic "Všichni zaměstnanci" group) with the role `User`. Adding or removing access later is only this step. Assigning a *group* needs Entra ID P1 (part of Microsoft 365 E3/E5); on the free plan, assign people one by one.
6. Hand over `ENTRA_TENANT_ID` (Directory (tenant) ID, the GUID, not the domain name), `ENTRA_CLIENT_ID` (Application (client) ID) and the secret.

Admin sign-in asks only for the `openid` scope, so the token carries no name or e-mail, only the role. Nothing about the signed-in admin is stored; the admin cookie holds only an expiry time (8 h, and it dies when the browser closes). The mentor sign-in reads only `name` and `email` (or `preferred_username`) and stores them in `MentorVolunteer` with `viaMicrosoft = true`, unlinked from results like a typed sign-up; then it signs the person out of Microsoft (`/mentor/done`). Every sign-in asks for the password again (`prompt=login`), because hospital computers are shared. Decision notes: `../docs/notes/2026-11-28-1410-filip-entra-admin-sign-in.md`, `../docs/notes/2026-11-28-1646-filip-mentor-microsoft-sign-in.md`.

## Deploy (Vercel project `myska`, Neon Postgres in Frankfurt)

From `web/`, with the Vercel CLI logged in (`npx vercel@latest login`; the project link lives in the git-ignored `.vercel/`):

```bash
npx vercel@latest --prod        # install, prisma db push, next build; functions run in fra1 (vercel.json)
npm run db:seed:prod            # (re)seed production: workplaces + demo rounds (deletes demo rounds' answers)
```

Production talks to Neon through Neon's serverless driver (WebSocket on port 443, `src/lib/db-adapter.ts`), so seeding works even on networks that block the Postgres port 5432, like the hackathon Wi-Fi. `prisma db push` itself needs port 5432, so it runs only in the Vercel build. The free Neon database sleeps when idle; the first request after a pause can be slow or fail once, so retry.

Only deploy with `--prod`: preview deployments would use the same production database. `ADMIN_PASSWORD`, `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are set in the Vercel project (add the `ENTRA_*` variables there to switch production to Microsoft sign-in) (`npx vercel@latest env ls`). Do not turn on Vercel Analytics or Speed Insights (no trackers, see root `CLAUDE.md`).

## Conventions and gotchas

- **Next.js 16 has breaking changes**, see `AGENTS.md`. Read `node_modules/next/dist/docs/` before using an API you remember from older versions.
- `cacheComponents` is on. A server component that reads the DB must `await connection()` (from `next/server`) before the query and be wrapped in `<Suspense>`; otherwise the query runs at build time and the page shows stale data. See `src/app/page.tsx`.
- **Prisma 7, not 8.** `npm i prisma` currently installs an 8.0 release candidate, which has no SQLite support. Keep `prisma`, `@prisma/client`, `@prisma/adapter-better-sqlite3` and `@prisma/adapter-pg` on the same 7.x version.
- Prisma 7's `migrate dev` no longer regenerates the client; `npm run db:migrate` does both.
- Reading cookies needs a `<Suspense>` boundary too: pages keep a static shell and put the session-dependent part in an async component inside `<Suspense>` (see `src/app/results/page.tsx`).
- Privacy and UI rules for every change: root `CLAUDE.md`.
- Assessment rules (scoring, privacy, Level 0): `../.claude/agents/assessment-designer.md`.
- Synthetic data only; no real names or personal numbers in the schema or seed.

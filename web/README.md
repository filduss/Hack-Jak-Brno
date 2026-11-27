# Digital Ready — web app

Next.js 16 (React 19, TypeScript, App Router, Tailwind 4) + Prisma 7 + SQLite. One process serves both the UI and the server code that talks to the database.

## Run

```bash
cd web
npm run setup   # npm install (+ prisma generate), apply migrations, seed synthetic data
npm run dev     # http://localhost:3000
```

`.env` is optional: without it the DB is `web/dev.db`. To change it, `cp .env.example .env`.

## Database

| Command | What it does |
|---|---|
| `npm run db:migrate` | After editing `prisma/schema.prisma`: create and apply a migration |
| `npm run db:seed` | Insert or update the synthetic seed data |
| `npm run db:reset` | Drop the DB, re-apply migrations, re-seed |
| `npm run db:studio` | Browse the data in Prisma Studio |
| `npx prisma generate` | Regenerate the client (also runs on `npm install`) |

The client is generated into `src/generated/prisma` (git-ignored). Import the shared instance from `@/lib/prisma`, only in server code (server components, route handlers, server actions), never in `"use client"` files.

## Conventions and gotchas

- **Next.js 16 has breaking changes**, see `AGENTS.md`. Read `node_modules/next/dist/docs/` before using an API you remember from older versions.
- `cacheComponents` is on. A server component that reads the DB must `await connection()` (from `next/server`) before the query and be wrapped in `<Suspense>`; otherwise the synchronous SQLite driver runs the query at build time and the page shows stale data. See `src/app/page.tsx`.
- **Prisma 7, not 8.** `npm i prisma` currently installs an 8.0 release candidate, which has no SQLite support. Keep `prisma`, `@prisma/client` and `@prisma/adapter-better-sqlite3` pinned to the same 7.x version.
- `Department` in the schema is only an example model; replace it with the real data model.
- Assessment rules (scoring, privacy, Level 0): `../.claude/agents/assessment-designer.md`.
- Synthetic data only; no real names or personal numbers in the schema or seed.

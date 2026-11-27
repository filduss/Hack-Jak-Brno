# Web app base: Next.js + Prisma + SQLite
**Who:** honza · **When:** 2026-11-27 21:17 · **Area:** infra

**Done:** `web/` is an empty base for the team: Next.js 16 + TypeScript + Tailwind, Prisma 7 on SQLite with one example model (`Department`) and a seed. `npm run setup && npm run dev` works; the home page reads from the DB. Typecheck, lint and production build pass. No domain model or features yet, on purpose: teammates build on this.
**Why this way:** see `docs/notes/2026-11-27-2117-honza-stack.md`.
**Blockers / risks:** Next 16 and Prisma 7 differ from older versions most of us know; gotchas are in `web/README.md`.
**Next:** agree on the data model and split the work (assessment flow, manager view).

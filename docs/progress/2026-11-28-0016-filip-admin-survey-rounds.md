# Admin dashboard with survey rounds
**Who:** filip · **When:** 2026-11-28 00:16 · **Area:** frontend

**Done:** `/admin` now has one tab per survey round plus an overview tab. Overview: the running round with its count, totals, and one small column chart per DigComp area showing the share of people who need support across ended rounds, with a table view. Round tab: the code and a count while it runs; after it ends, totals, a meter per area with last round's value, and the workplace table. Create, edit, end early and delete work. Employees enter the round's shared code, which works only while the round runs.
**Why this way:** one shared code per round, results only after the end, ended rounds frozen; see `docs/notes/2026-11-28-0016-filip-survey-rounds.md`.
**Blockers / risks:** after pulling, run `npm run db:migrate && npm run db:seed` and restart the dev server. Per-person progress across rounds no longer exists.
**Next:** wire Honza's 21 tests into the DB flow so rounds collect real results; optional per-workplace trend across rounds.
**Pitch angle:** a manager sees spring → summer → autumn per area at a glance, never a person.

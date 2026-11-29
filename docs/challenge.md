# Our challenge

**Status:** CHOSEN — 02 Digital Ready (FN Brno), 2026-11-27
**Product name:** Myška (logo: `web/src/app/icon.svg`, also `web/public/myska.svg`), 2026-11-28

Single source of truth for what we are building and how it is judged. Fill in the official part as soon as the challenge is picked; `/judge` scores against it.

## Official (copy from the brief / organizers, verbatim where possible)

- **Challenge name:** 02 Digital Ready
- **Zadavatel (owner) and contact mentor:** Fakultní nemocnice Brno · mentor: TODO
- **Problem statement (verbatim):**
  > FN Brno připravuje nový nemocniční informační systém a jeho úspěch stojí i na tom, jak jsou na změnu připravení lidé. Sestra s 24 lety praxe, mladý lékař i administrativa potřebují úplně jinou podporu. Postavte prototyp, který zaměstnanci přes krátké interaktivní posouzení z praktických situací ukáže profil jeho připravenosti (digitální kompetence, postoj ke změně, zapojení do projektu, připravenost na nový NIS) a doporučí vzdělávání na míru podle role. Posouzení jde opakovat a sledovat posun v čase. Vedení dostane agregovaný přehled pracovišť, která potřebují víc podpory — bez stigmatizace jednotlivců a s ohledem na soukromí. Inspirací může být model EMRAM, vítaná je gamifikace nebo krátké výukové moduly.
- **Provided data / APIs / access:** TODO (ask the owner)
- **Required deliverables:** TODO
- **Submission deadline and format:** TODO
- **Pitch length and format:** TODO
- **Judging criteria and weights:** TODO
- **Side challenges we also target:** undecided (InterSystems — see `docs/hackathon.md`)

## Our take

- **Problem in one sentence:** A new NIS fails if staff are not ready, and today nobody knows who needs what kind of help before go-live.
- **Target user:** every FN Brno employee who will use the NIS (nurses, doctors, admin staff); secondary user: department heads and the NIS project team.
- **Solution in one sentence:** A 5-minute, game-like assessment of practical hospital situations, mapped to the EU DigComp 3.0 framework, that gives each employee a readiness profile and role-specific training, and gives management a privacy-safe heat map of departments that need support.
- **Demo flow:** draft, platform built with the 20 round-based tests: nurse enters the round code `DEMO` (one code for everybody in a survey round) → Level 0 (drag the circle into the marked spot) → picks workplace → short intro (picks one of three position groups: lékařské / nelékařské / administrativní; stored on the attempt, words the tasks) → tests in rounds: level 1 of all five areas, then the next level only where the person succeeded (up to 20 tasks); one try per task, no time limit, no points: a wrong step ends the task quietly, "Další úkol" skips it; phone or computer → a few optional questions (`/feedback`: struggling people are asked how they see the change and offered SPIS, strong ones are invited to volunteer as IT mentors, everyone gets stars + an optional comment) → result in two views: "Stručně" (what went well, up to 3 next steps with a tip, 5 areas, up to 3 courses) and "Podrobně" (measuring rules, every task step by step: what the person did, how it was scored, what came next, why the area got its level) → switch to `/admin` → overview of how each area changes across past rounds, one tab per round (results only after it ends, small groups suppressed; results are shown separately for computer and phone (switch Počítač | Telefon)), create / edit / end / delete rounds → second tab "Připravenost lidí (podle vzoru EMRAM)": staff-readiness stages 0–7 modelled on the EMRAM ladder (skills, not hospital digitalisation) per workplace and for the hospital, from the newest ended round, plus questionnaire answers and mentor volunteers per ended round → retake in the same browser shows "zlepšení od minula". Readiness pulse: only the attitude question for the support band so far. Open: 5 vs 10 min cap and no gamification, see `docs/notes/2026-11-27-2155-filip-platform-flow-and-ui.md`.
- **MVP must-haves:**
  - Level 0 gate at the start of every run (first attempt and retakes) that routes non-users to in-person onboarding.
  - 20 interactive tasks (5 areas × 4 levels), played in rounds.
  - Short readiness pulse (attitude to change, project involvement, NIS readiness).
  - Employee profile per area + max 3 role-based recommendations.
  - Manager dashboard: aggregates per department × role, minimum group size 5.
  - Retake with change over time.
- **Nice-to-haves:** micro-learning modules in-app, ~~EMRAM-style department stages~~ (done: `/admin/stages`), badges, task variants generator.
- **Out of scope** (decided, with reason): Highly advanced DigComp level (cannot be measured in 5 min); individual results for managers (privacy and anti-stigma requirement in the brief).

Design rules for the assessment live in `.claude/agents/assessment-designer.md`; the DigComp summary in `docs/reference/digcomp-3.0.md`.

## How to run

Exact commands to get the demo running from a fresh clone. `/judge` follows this literally; if it fails, that is a finding.

Requires Node.js 20+ (tested with 24).

```bash
cd web
npm run setup   # install, generate Prisma client, migrate SQLite, seed synthetic data
npm run dev     # open http://localhost:3000
```

Log in with code `DEMO` (the running demo round; `npm run db:seed` recreates the demo rounds). Admin: http://localhost:3000/admin, password `digitalready` (dev only).

**Live demo:** https://myska.vercel.app (Vercel, functions in Frankfurt; Neon Postgres in Frankfurt; synthetic data only). Code `DEMO`; admin password: ask Honza (not in the repo). Deploy from `web/` with `npx vercel@latest --prod`, reseed with `npm run db:seed:prod`.

Details, DB commands and deploy: `web/README.md`.

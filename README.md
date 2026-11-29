# Myška

**Is FN Brno's staff ready for the new hospital information system?** Myška finds out with short, practical tasks instead of a questionnaire, and shows each employee what to learn next. Management sees which workplaces need support, never who.

Hack jak Brno 2026 · challenge 02 *Digital Ready* (Fakultní nemocnice Brno) · live demo: **https://myska.vercel.app** (code `DEMO`, synthetic data only)

## How it works

**For the employee**
1. Type the survey round's code (the same for everyone) and tick consent. No name, no login.
2. Do a quick check that you can use a mouse or touch screen. If you can't yet, you're guided to an in-person introduction instead of getting a score.
3. Pick your workplace and position group, then solve everyday situations on a mock hospital PC or phone. There are 5 areas of the EU **DigComp 3.0** framework and 4 levels each, and you go one level higher wherever you succeed. One try per task, no stopwatch, no points.
4. Get your result: what went well, up to 3 next steps with tips, and courses. An unsolved task shows as "Ještě ne" (not yet), never as a failure.

**For management** (`/admin`)
- Create survey rounds.
- **Na co se zaměřit:** a ranked list of the areas that need support, the workplaces most affected, and concrete steps tied to DigComp.
- **Připravenost lidí:** a 0–7 stage per workplace, modelled on HIMSS EMRAM, but for people instead of software.
- Progress across rounds, computer and phone results kept apart, optional questionnaire answers, volunteer IT mentors, and a PDF report.

## Principles

- **Privacy first.** Pseudonymous by design. Results appear only after a round ends, and only for groups of 5 or more. There is no per-person view. One tick to join, one button to delete your answers.
- **No AI judges people.** Scoring is a plain, explainable rule, and nothing is inferred from behaviour. Results suggest; they never decide anything automatically.
- **For every age.** Large, calm, plain Czech, no gamification. Every drag has a tap and keyboard alternative, with WCAG 2.1 AA as the target.
- **Built on recognised sources:** EU DigComp 3.0, HIMSS EMRAM, Prosci ADKAR, WHO/Europe's digital health action plan, NHS DSAT, SPIS. **Designed to comply with** GDPR, the AI Act, the Czech Labour Code, accessibility law (zákon 99/2019) and NIS2.

## Run it

Requires Node.js 20+.

```bash
cd web
npm run setup   # install, migrate SQLite, seed synthetic data
npm run dev     # open http://localhost:3000
```

| Who | Where | Login |
|---|---|---|
| Employee | http://localhost:3000 | code `DEMO` |
| Management | http://localhost:3000/admin | password `digitalready` (local dev only; set `ADMIN_PASSWORD` in `web/.env`) |

**Stack:** React 19 + TypeScript on Next.js 16, Tailwind 4, Prisma 7 (SQLite locally, Postgres in the demo), Typst for PDFs, Microsoft Entra ID for admin sign-in when configured.

## Docs

- `docs/challenge.md`: the brief, our solution, how to run
- `docs/pitch-briefing.md`: sources, laws, decisions and their reasons, jury Q&A
- `docs/pitch.md`: the pitch draft
- `web/README.md`: development, database and deploy

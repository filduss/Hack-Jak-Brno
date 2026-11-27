# Assessment platform UI: code → Level 0 → workplace → assessment → results → courses, plus admin
**Who:** filip · **When:** 2026-11-27 21:55 · **Area:** frontend

**Done:** Whole employee flow works end to end on branch `feat/assessment-platform-ui`: code entry (`/`), Level 0 drag check (`/check`), workplace combobox (`/workplace`), assessment runner with 5 placeholder tasks (`/assessment`, resumes after reload, 10-minute cap), results per DigComp area with up to 3 recommended courses (`/results`, `/courses`), privacy page (`/privacy`). Admin (`/admin`): generates access codes, shows aggregates per workplace with suppression below 5. Data model: Workplace, Participant (code only), Attempt, Answer. Seed adds placeholder workplaces, demo codes DEMO01–05 and 31 synthetic respondents. Verified with a headless-browser run at desktop and phone width (drag, tap-tap, timeout, logout, admin code → login); typecheck, lint and build pass.
**Why this way:** see `docs/notes/2026-11-27-2155-filip-platform-flow-and-ui.md`; privacy and UI rules now in CLAUDE.md.
**Blockers / risks:** Workplace list and courses are placeholders (hospital to provide). 5 vs 10 minutes and gamification conflict with challenge.md, team to settle.
**Next:** real tasks plug into `web/src/assessment/plan.ts` + `task-components.tsx`; readiness pulse; role question; adaptive plan (P6).
**Pitch angle:** Level 0 turns "can't use a computer" into a warm hand-off to a colleague instead of a failed test.

# Round-based test system: implementation plan

Written for: the model (or person) who implements it, step by step, without prior context.
Owner agent: `.claude/agents/test-builder.md`. Decision note: `docs/notes/2026-11-28-1618-honza-round-test-system.md` (+ `docs/notes/2026-11-28-1638-honza-round-tests-details.md`).

Read this whole file first, then do the phases **in order**. Each phase has its own file with exact steps, code, tests and a "done when" list. Do not skip ahead: later phases assume earlier ones are merged and green.

## 1. What we are building (one paragraph)

The Myška assessment measures hospital staff in the 5 DigComp 3.0 areas. Today the real flow (`/assessment`) runs a fixed list of 10 tests ("Stage 2"), scored pass/ok/fail with no time limit, and on a phone it shows the desktop mock PC shrunk to a tiny size. We replace this with **rounds**: round 1 plays the level-1 test of every area. Each later round plays the next level, but only in the areas whose previous test was **passed**. A test is scored with **hidden points** (100, minus 3 per second after 5 s, minus 30 for help, passed at ≥ 40). A wrong answer can be **retried**. Every test gets a real **mobile version** (a phone app in portrait) next to the desktop version (the mock PC). The UI must feel familiar and look polished.

## 2. Decisions that are fixed (do not change them; ask the team if one seems wrong)

> **Superseded 2026-11-28 (D4–D8, D10 "duration decides"):** one try per test, no points, no time limit, no help; a wrong answer or a marked wrong button ends a test silently. See `docs/notes/2026-11-28-2124-honza-one-try-no-points.md` and `.claude/agents/test-builder.md`.

| # | Decision | Where it matters |
|---|---|---|
| D1 | 5 areas × 4 levels, **one test per cell**: the existing 20 tests `A{area}-L{level}-<slug>`, reused. | everywhere |
| D2 | Run order: position group → Stage 1 warm-up (unchanged) → **round 1** (A1-L1 … A5-L1) → round n+1 = level n+1 only for areas passed in round n, in area order. Run ends when no area is active. 5 to 20 tests. | `01-engine.md` (rounds), `03-runner-and-flow.md` |
| D3 | Area result = **highest level passed** (0 = "Začínáte"). `engine/estimate.ts` already computes this; do not change it. | results, admin |
| D4 | Points: start **100**; after **5 s** grace, **−3 per full second**; opening help **−30** once. All numbers in `config.ts`; they will be tuned. | `01-engine.md` |
| D5 | **Passed = solved with ≥ 40 points.** Everything else (solved with < 40, time limit, skipped, critical error) = failed. Stored outcome is only `pass` or `fail`. | engine, server |
| D6 | **Fixed time limit** = when the time decay alone empties the points: 5 s + ⌈100/3⌉ s = **39 s**. Help lowers the points (possibly to 0 = failed) but **never ends a test**; the person may still finish it with the hint. | engine, shell |
| D7 | **Points are never visible** to the person: no number, no bar, no countdown, not on the results either. The detailed results explain the rule **in seconds and words**, never in points. Points may be shown **only in dev pages** (`/assessment/dev*`, not in production). | shell, results |
| D8 | **Wrong answers can be retried.** A test ends only when solved, at the time limit, when skipped, or on a critical (irreversible, harmful) action. After a wrong try a calm one-line note says what to check; the person continues. | shell, every test |
| D9 | Each test has **desktop and mobile layouts** over the same variants, state and `score.ts`. Layout is chosen **once per run** from the viewport. | `02-shell.md`, `04-mobile-kit.md`, `05-tests.md` |
| D10 | No new database field. The server still receives only test id, outcome, duration. Duration now **decides** pass/fail, so `/privacy` text changes and `CONSENT_VERSION` is bumped. | `06-results-and-docs.md` |
| D11 | Stage 2 (fixed list of 10) and the adaptive staircase runner are **removed** once the round runner works. | `03-runner-and-flow.md` |

## 3. Vocabulary

- **Area**: DigComp competence area 1–5 (`AreaId`). Called "category" by the team.
- **Level**: 1 Basic, 2 Intermediate, 3 Advanced, 4 Highly advanced (`Level`).
- **Test**: one task in a mock app (`TestDefinition`), one per area × level.
- **Round**: one pass over the still-active areas at one level. Round number = level.
- **Try / attempt**: one submission inside a test (a drop, a "Hotovo", a "Send"). Wrong tries do not end the test.
- **End reason**: why a test ended: `solved`, `timeout`, `skipped`, `critical`.
- **Active time**: time the test was on screen and the page visible (paused while the tab is hidden or the phone is in landscape on the mobile layout).
- **Layout**: `"desktop"` (mock PC in the 960×600 frame) or `"mobile"` (phone app, full width, not scaled).

## 4. Architecture after the change

```
/assessment (app/assessment/runner.tsx: PlatformRunner)
  ├─ RoleQuestion                    (unchanged)
  ├─ Stage1 warm-up                  (unchanged logic; renders mobile layout on phones)
  ├─ RoundRunner  (assessment/stages/rounds/RoundRunner.tsx)        NEW
  │    ├─ engine/rounds.ts   which test comes next                   NEW, pure
  │    ├─ RoundIntro screen  before each round                       NEW
  │    └─ TestFrame (shell/TestFrame.tsx)                            REWRITTEN
  │         ├─ engine/clock.ts   pausable active-time clock          NEW, pure
  │         ├─ engine/points.ts  points, time limit, pass deadline   NEW, pure
  │         ├─ engine/outcome.ts solved? → end reason → pass/fail    REWRITTEN, pure
  │         ├─ desktop: StageLayout (stages/StageLayout.tsx) + mock-os  CHANGED a little
  │         └─ mobile:  MobileStageLayout (stages/MobileStageLayout.tsx) + mock-mobile   NEW
  └─ submitAssessment (app/actions.ts) → /feedback → /results     (small changes)
```

Tests keep their folder layout and gain files:

```
tests/a1-l1-move-file/
  definition.ts        + retry, retryText, mobile { component, texts }
  variants.ts          unchanged (maybe mobile help strings)
  score.ts             reviewed: solved ⇔ score 1; criticalError only for irreversible actions
  score.test.ts        updated
  Component.tsx        desktop; handles `attempt` (retry) and polish
  MobileComponent.tsx  NEW
```

## 5. Phases (do in order; each ends green: `npm test`, `npx tsc --noEmit`, `npm run lint` in `web/`)

| Phase | File | Result you can see |
|---|---|---|
| 0 | this file | branch created, docs read |
| 1 | `01-engine.md` | pure engine modules + unit tests; nothing visible changes |
| 2 | `02-shell.md` (part A) | `TestFrame` with points, time limit, retry, end reasons; all 20 tests retry-ready (desktop) |
| 3 | `03-runner-and-flow.md` | real flow runs rounds on desktop; seed is round-shaped; Stage 2 and the adaptive runner deleted; server accepts 20 answers |
| 4 | `06-results-and-docs.md` | results texts, privacy, docs updated. **Checkpoint: ask a human to hand-test on desktop and tune the numbers.** |
| 5 | `02-shell.md` (part B) | layout picking, `MobileStageLayout`, rotate overlay, Stage 1 on phones, dev sandbox mobile preview |
| 6 | `04-mobile-kit.md` | `mock-mobile/` kit with a kitchen-sink dev page |
| 7 | `05-tests.md` | `MobileComponent` for all 20 tests (level 1 first, then 2, 3, 4) |
| 8 | `05-tests.md` §4 | desktop UI polish audit of all 20 tests |
| 9 | `07-qa.md` | full QA matrix, acceptance checklist, final docs |

Commit after every step that is green, message `<area>: <what>` (e.g. `engine: points and time limit`, `tests: A1-L1 mobile`). Small commits. Commit docs with the code they describe. Work on branch `feature/round-tests`; do not push to `main` and **never run `vercel` deploy commands** (CLAUDE.md).

## 6. Rules that bind every phase

1. **Read `CLAUDE.md`** (privacy, EU law, UI principles) and `.claude/agents/test-builder.md` before coding.
2. **Keep scoring pure.** Points, outcome, rounds, clock: plain TypeScript functions in `web/src/assessment/engine/`, no React, each with a `*.test.ts` (vitest). The UI only calls them.
3. **Nothing new is stored.** Do not add a Prisma field, `localStorage`, analytics or logging of behaviour. Task details stay in tab memory (`app/results/detail-store.ts`) as today.
4. **Never show points, timers, or countdowns** outside the dev pages. Never write "špatně", "chyba", "neúspěch", "selhal". Formal "vy". Czech UI, English code and comments.
5. **Never infer feelings or attitude from behaviour** (AI Act Art. 5(1)(f)). Time only decides pass/fail by the published rule.
6. **Accessibility:** touch targets ≥ 44 px, primary buttons ≥ 56 px tall, keyboard path for everything on desktop, tap path for everything on mobile, meaning never by colour alone.
7. **Synthetic data only**: invented patients, staff, addresses.
8. **Do not delete or rewrite** something the plan does not mention. If you find a conflict between this plan and the code, stop and write it down in your report instead of guessing.
9. After each phase write a progress entry in `docs/progress/` (template in `CLAUDE.md`; timestamp from `date +%Y-%m-%d-%H%M`; author = the teammate you work for, lowercase first name).

## 7. When to stop and ask a human

- A test cannot reach score exactly 1 for a fully correct answer, or "fully correct" is ambiguous.
- A mobile version would need to change the test's competence or level (not just its skin).
- Anything would add stored data, a third-party script/CDN/font, or show points to a participant.
- `npm test` fails in code you did not touch.
- You cannot check the UI visually (no browser tool): finish the phase, then list the URLs and sizes for a human to check (see `07-qa.md`).

## 8. Definition of done (whole project)

- [ ] `/assessment` runs Stage 1 → rounds → saves → `/feedback` → `/results`, on desktop and on a phone.
- [ ] All 20 tests: retry works, solved/critical rules as in `05-tests.md`, desktop polished, mobile version done and checked at 360×640, 390×844, 430×932.
- [ ] Points rule, time limit, pass deadline, rounds: unit tested, numbers only in `config.ts`.
- [ ] Points and countdowns never visible outside dev pages (grep check in `07-qa.md`).
- [ ] `/results` "Podrobně" explains the new rule in words; `/privacy` updated, `CONSENT_VERSION` bumped.
- [ ] Seed produces round-shaped data; admin pages still render.
- [ ] Stage 2, adaptive runner, staircase removed; no dead imports; `npm test`, `tsc`, `lint`, `npm run build` green.
- [ ] Docs: `docs/challenge.md` demo flow, progress entries, decision notes, `plans/tests/shared/*.md` marked superseded.

# Round runner, 20-answer server cap, and round-shaped seed
**Who:** Honza · **When:** 2026-11-28 17:14 · **Area:** frontend

**Done:** Added `testFor()` in `registry.ts`, `RoundIntro.tsx`, `RoundRunner.tsx`, and `layout-mode.ts` (`useRunLayout` / `useLandscape`). Wired `PlatformRunner` (`app/assessment/runner.tsx`) to play rounds, updated `submitAssessment` (`app/actions.ts`) to accept up to `MAX_TESTS` (20) `pass`/`fail` answers, converted `demo-data.ts` and `prisma/seed.ts` to round-shaped answers with a separate `durationRandom` stream (144 synthetic people seeded locally), replaced `/assessment/dev/run` with the round harness, and removed Stage 2, `AssessmentRunner`, `ResultsSummary`, `staircase`, and `summarise`.
**Why this way:** Follows `plans/round-tests/03-runner-and-flow.md` so every area climbs level by level on pass while keeping admin demo distributions unchanged.
**Blockers / risks:** None.
**Next:** Finalize Phase 4 docs/privacy commit and implement Phase 5 (`MobileStageLayout`, rotate overlay, Stage 1 on phones, mobile preview in `DevSandbox`).


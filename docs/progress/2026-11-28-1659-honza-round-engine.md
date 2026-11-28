# Round engine: points, clock, rounds, new outcome rule
**Who:** Honza · **When:** 2026-11-28 16:59 · **Area:** backend

**Done:** Added pure engine modules in `web/src/assessment/engine/` (`points.ts`, `clock.ts`, `rounds.ts`, rewritten `outcome.ts`) and round-system config constants in `web/src/assessment/config.ts`. All 61 engine tests, `tsc --noEmit`, and `eslint` pass.
**Why this way:** Follows `plans/round-tests/01-engine.md` so scoring, active-time pausing, and round progression remain pure, unit-tested TypeScript functions without touching the UI yet. Temporarily kept deprecated `effectiveScore`/`classifyOutcome` until Phase 2 rewrites `TestFrame.tsx`.
**Blockers / risks:** None.
**Next:** Implement Phase 2 (`TestFrame`, `StageLayout` progress/retry UI, neutral confirmations, and retry rules across all 20 tests).


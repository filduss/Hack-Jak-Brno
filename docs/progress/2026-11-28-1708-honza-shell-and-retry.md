# Shell and retry rules for all 20 tests
**Who:** Honza · **When:** 2026-11-28 17:08 · **Area:** frontend

**Done:** Rewrote `TestFrame.tsx` with the pausable `Clock`, active-time limit (`TIME_LIMIT_MS`), hidden points calculation, and `reset`/`keep` retry logic. Updated `StageLayout.tsx` with `ProgressInfo`, calm retry note slot, and `done`/`neutral` feedback tones. Made `SuccessFlash` and inline task toasts neutral (`bg-slate-800`). Added `retry`/`retryText` and `useRetryUnlock` across all 20 tests + `l0-gate`, dropped reversible `criticalError` in `A1-L4` and `A2-L2`, made `A4-L4` critical ticks end immediately, fixed `A4-L3` introduced-problem scoring, and added the dev-only points panel to `DevSandbox.tsx`.
**Why this way:** Follows `plans/round-tests/02-shell.md` Part A and `05-tests.md` §1–2 so every test supports calm retries before replacing the runner with rounds.
**Blockers / risks:** None (`tsc --noEmit`, 49 test files / 365 tests, and `eslint` pass).
**Next:** Implement Phases 3 & 4 (round runner, `/assessment` flow, 20-answer server cap, round-shaped seed, old runner deletion, `/results` and `/privacy` updates).


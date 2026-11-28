# Results rules in seconds, privacy notice, and docs
**Who:** Honza · **When:** 2026-11-28 17:15 · **Area:** backend

**Done:** Rewrote `measureTask`, `RULES_CS`, and `areaReasonCs` in `result-detail.ts` (plus boundary unit tests in `result-detail.test.ts`) to explain the round rule in seconds and words without points. Updated `/privacy` (`app/privacy/page.tsx`) to state that task duration decides whether a task counts as solved, bumped `CONSENT_VERSION` in `src/lib/consent.ts` to `2026-11-28.3`, updated `docs/challenge.md`, and marked `plans/tests/README.md` + `plans/tests/shared/*.md` as superseded. Also fixed a pre-existing Next 16 `<Suspense>` prerender issue in `app/admin/no-access/page.tsx` so `npm run build` passes.
**Why this way:** Follows `plans/round-tests/06-results-and-docs.md` and `CLAUDE.md` transparency rules; hand-testing and threshold tuning will happen together after mobile is implemented.
**Blockers / risks:** Threshold tuning in `config.ts` still pending human hand-testing at the end.
**Next:** Implement Phase 5 (`MobileStageLayout`, rotate overlay, Stage 1 on phones, mobile preview in `DevSandbox`).


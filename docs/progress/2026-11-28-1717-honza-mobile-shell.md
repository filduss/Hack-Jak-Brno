# Mobile stage layout, rotate overlay, and sandbox preview
**Who:** Honza · **When:** 2026-11-28 17:17 · **Area:** frontend

**Done:** Added `MobileStageLayout.tsx` (compact header, assignment card, fluid app area, bottom help sheet with `"Poradit?"`/`"Rozumím"`/`"Přeskočit krok"`, footer actions), wired `TestFrame.tsx` to render `MobileStageLayout` when `definition.mobile` exists (with dev-mode fallback warning otherwise), added the landscape rotate overlay and `Clock` pause source, updated `Stage1.tsx` and `steps.tsx` for 360 px portrait phones, fixed `Highlight` badge edge clipping (`right-1`), and added desktop/mobile preview sizes (`390×844`, `360×640`, `430×932`) to `DevSandbox.tsx`.
**Why this way:** Follows `plans/round-tests/02-shell.md` Part B so every phone test runs natively in portrait without scaling down the 960×600 desktop frame.
**Blockers / risks:** None (`tsc --noEmit`, 48 test files / 349 tests, and `eslint` pass).
**Next:** Implement Phase 6 (`mock-mobile/` UI kit and `/assessment/dev/mobile-kit` kitchen-sink page).


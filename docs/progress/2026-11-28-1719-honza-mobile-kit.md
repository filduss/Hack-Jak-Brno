# Mobile kit and kitchen-sink dev page
**Who:** Honza · **When:** 2026-11-28 17:19 · **Area:** frontend

**Done:** Built `web/src/assessment/mock-mobile/` (`icons.tsx`, `chrome.tsx`, `controls.tsx`, `sheets.tsx`, `apps.tsx`, `index.ts`) with all phone-app building blocks (`MobileApp`, `StatusStrip`, `AppBar`, `AppBody`, `BottomBar`, `Section`, `ListRow`, `SwitchRow`, `SelectRow`, `CheckRow`, `BottomSheet`, `OptionSheet`, `ActionSheet`, `Chip`, `SearchField`, `MobileInput`, `Segmented`, `PrimaryButton`, `IconButton`, `Toast`, `ChatThread`/`ChatBubble`/`ChatComposer`, `MailListMobile`/`MailRead`, `FileRowMobile`), added `responsive` sizing to `MiniChart.tsx`, and added the kitchen-sink preview at `/assessment/dev/mobile-kit` (`360×640`, `390×844`, `430×932`).
**Why this way:** Follows `plans/round-tests/04-mobile-kit.md` so all 20 mobile tests share one generic, accessible phone-app look with ≥ 44 px targets and no vendor branding.
**Blockers / risks:** None (`tsc --noEmit`, 48 test files / 349 tests, and `eslint` pass).
**Next:** Implement Phase 7 (`MobileComponent.tsx` + `definition.mobile` for all 20 tests, Level 1 → Level 4).


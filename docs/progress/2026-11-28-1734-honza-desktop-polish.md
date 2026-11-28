# Progress: Desktop UI polish audit across Areas 1–5

**Timestamp:** 2026-11-28 17:34  
**Author:** honza  
**Branch:** `feature/round-tests`

## Summary of Changes
Audited all 20 desktop test components and test copy across Areas 1–5 (`960×600` frame, typography, window chrome, interactive targets, instruction length, Czech typography):

- **Shared (`shell/texts.ts`, `tests/definitions.test.ts`):**
  - Added `czechNbsp()` in `testTexts()` to bind single-letter Czech prepositions/conjunctions (`v, s, k, z, o, u, a, i`) with `\u00a0` across all instruction, hint, help, and retry copy on both desktop and mobile.
  - Tightened `definitions.test.ts` instruction length assertion to `<= 20` words across all variants and roles (all 20 tests pass).
- **Area 1 (`A1-L4`):** Raised secondary source citation text in `a1-l4-source-triage/Component.tsx` from `12px` (`text-xs`) to `13px` (`text-[13px]`).
- **Area 2 (`A2-L2`, `A2-L3`):**
  - Wrapped `a2-l2-choose-channel/Component.tsx` in mock-OS `<Window title="Rozdělení zpráv">` inside `<Screen>` (`920×515`) so cards and channel drop zones sit cleanly side by side without clipping.
  - Bumped participant chip remove buttons (`size-10`) and `"externí"` badge (`text-[13px]`) in `a2-l3-meeting-settings/Component.tsx`.
- **Area 3 (`A3-L3`, `A3-L4`):**
  - Raised color/folder `<select>` controls in `a3-l3-mail-rule/Component.tsx` from `h-9` to `h-10`.
  - Bumped chart data table font size in `a3-l4-fix-chart/Component.tsx` from `text-xs` to `text-[13px]`.
- **Area 4 (`A4-L4`):**
  - Wrapped the decision checklist of `a4-l4-mfa-vishing/Component.tsx` in `<Window title="Bezpečnostní kontrola" width={590} height={516}>` alongside `<PhoneMock>` inside `<Screen>` and raised sub-labels inside `<PhoneMock>` from `text-xs` to `text-[13px]`.
- **Area 5 (`A5-L3`, `A5-L4`):**
  - Raised Wi-Fi network note text in `a5-l3-nis-wont-load/Component.tsx` from `text-xs` to `text-[13px]`.
  - Wrapped `a5-l4-assistive-match/Component.tsx` in `<Window title="Pracovní pomůcky a podpora" width={928} height={526}>` inside `<Screen>`, bumped `"Nástroje (max. 2)"` to `text-[13px]`, and enlarged assigned-tool remove buttons to `size-10`.

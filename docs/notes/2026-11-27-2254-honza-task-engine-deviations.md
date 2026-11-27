# Task engine: where the implementation differs from plans/tests
**Who:** honza · **When:** 2026-11-27 22:54 · **Type:** decision

**Context:** `plans/tests/` was written before Filip's platform (code → Level 0 → workplace → runner → results, Prisma) landed. Implementing the plan literally would have overwritten his `types.ts` and `/assessment` page, so a few details had to give.

**Options / Outcome:**
- **Types file:** the plan's `assessment/types.ts` collides with the existing one (`Outcome`, `AreaId`, task specs for the placeholder flow). Chose a separate `assessment/test-types.ts`; the old file is untouched. Merge them when the engine replaces the placeholder tasks.
- **Routes:** the plan's `/assessment` page would replace Filip's DB-backed runner. Kept it; the new engine runs at `/assessment/dev` (sandbox: any test, variant, role, help) and `/assessment/dev/run` (full adaptive run, always shows Level 0, no DB). Both render "Not available" in production.
- **`complete()` is deferred by 60 ms** in `TestFrame`. Tests call `complete()` in the same handler that changes state, before their `report()` effect has run; without the delay the gate scored 2/3 instead of 1. The duration is still measured at the call.
- **Test frame units:** the app root font is 18 px, so Tailwind rem sizes would make every layout 12.5 % bigger than the plan's px coordinates. `[data-test-frame]` in `globals.css` re-pins `--spacing` and the type scale to px.
- **`HelpPointer` / `HelpOutline` / `Dialog` / drag ghost are portalled into the frame** (`FrameScaleContext.frame`), otherwise their frame coordinates are relative to whatever positioned parent the test happens to use. `HelpOutline` is an addition to the kit: it outlines an element by `data-help-id` when the test cannot wrap it in `Highlight` (composer send button, file-picker rows, table rows).
- **vitest 3, not 5:** `vitest@5` wants `@types/node >= 22`, the app pins 20.
- Small additions to the kit that tests needed: `Draggable.onActivate`, `Screen.taskbarItems`, `BrowserWindow.toolbarExtra`, `MailList.compact`, `MiniChart` (A3-L4).

**Consequences:**
- The engine is **not yet connected** to the saved flow: results are not stored, recommendations and the admin heat map still read the placeholder `Answer` rows. Next step is a server action that persists `AssessmentSummary` (`results[]` + `areas[]`) and maps `AreaEstimate.level` 0–4 to the existing area levels.
- Clinical content (lab values in A1-L3, SBAR snippets in A3-L2) is plausible but unreviewed; the plan asks for a clinician mentor to confirm.
- A3-L1 text selection and the Ctrl +/- shortcut in A5-L2 were checked in Chromium only.

**Pitch angle:** "21 micro-situations from a hospital PC, each scored the same way: solved fluently, solved with help, or not yet. Using the help button never costs dignity, it just caps the rating."

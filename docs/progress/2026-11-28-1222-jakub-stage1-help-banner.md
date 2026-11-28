# Stage 1: help banner and "Přeskočit krok" after a per-Step timeout
**Who:** Jakub · **When:** 2026-11-28 12:22 · **Area:** frontend

**Done:** Each Stage 1 Step has `helpAfterMs` and `help` in `web/src/assessment/stages/stage1/steps.tsx` (10–20 s). If the Step is not done by then, a calm banner with a 💡 fades in under the assignment (1.5 s). It gives practical how-to advice and a secondary "Přeskočit krok" button that moves on without the ✓ pause. The banner disappears once the Step is done.
**Why this way:** First-time users must never get stuck or feel judged. The advice says what to do, never that something went wrong, and there is no visible countdown (CLAUDE.md UI principles). The banner sits in the page flow, not as an overlay, so it never covers the task.
**Blockers / risks:** Not checked in a browser. When the banner appears it pushes the task card down a little and may make the page scroll on very short screens.
**Next:** Click through at 1280×720 and wait for the banner on Step 6, the tallest Step.

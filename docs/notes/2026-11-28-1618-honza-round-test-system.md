# Round-based test system with hidden points, desktop and mobile versions
**Who:** Honza · **When:** 2026-11-28 16:18 · **Type:** decision

**Context:** The live flow runs a fixed list of 10 of the 20 tests, scored pass/ok/fail with help ×0.6 and no time limit. On a phone the 960×600 desktop frame just shrinks. We want every area measured up to its real level, a simple scoring rule we can tune, and a real phone version.

**Options:**
- Keep the fixed 10: predictable length, but areas 2–5 top out at Intermediate.
- Adaptive staircase (assessment-designer P6): efficient, but hard to explain on stage.
- **Rounds by level (chosen):** round 1 plays level 1 in all 5 areas; each later round plays the next level only in the areas passed. Easy to explain ("you go up while you succeed") and every area can reach level 4.

**Outcome:**
- 5 DigComp areas × 4 levels, one test per cell (the existing 20 tests, reused).
- Hidden points per test: start 100; after 5 s, −3 per second; help −30. Points reach 0 = failed. Solved with ≥ 40 points = passed, which unlocks the next level of that area. Numbers live in `config.ts` and get tuned after hand testing.
- Wrong answers can be retried; mistakes cost only time. Skip and critical errors = failed.
- Points are never shown (CLAUDE.md: no points, no visible countdowns). Results explain the rule in words.
- Area level = highest level passed. Stored outcome becomes pass/fail; no new stored field (points follow from duration and help).
- Every test gets a desktop (mock PC) and a mobile (mock phone, portrait) layout over the same variants and scoring.
- Implementation is owned by the new agent `.claude/agents/test-builder.md`. It replaces assessment-designer P3, P6 and P12a.

**Consequences:**
- Worst case 20 tests × ~39 s ≈ 13 min, over the 5-minute goal. We need to measure typical length after hand testing.
- The "ok" outcome and the help ×0.6 factor go away; `estimateArea` already handles pass/fail.
- Open: help opened with ≤ 30 points left ends the test immediately; disable it or cap the cost.

**Pitch angle:** "Everyone climbs as far as they can: each area goes one level higher only after you've managed the one below. On a phone or a PC, the same everyday hospital situations."

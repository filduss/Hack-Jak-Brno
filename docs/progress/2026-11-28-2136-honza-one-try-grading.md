# One-try grading: no points, no time limit, no help
**Who:** Honza · **When:** 2026-11-28 21:36 · **Area:** frontend

**Done:** Round tests now end at the first answer. Solved = passed; a wrong answer, a marked wrong button, a risky step or "Další úkol" = not passed. No points, no 39 s limit, no help, no retry; every end shows the same "Pokračujeme dalším úkolem". All 20 tests were reviewed and every wrong button is marked in `WRONG_ACTIONS` (score.ts) and wired to `fail()`; new bad solutions in A2-L3, A3-L3 and A5-L1 (cancel all). `/results` "Podrobně" explains the rule and the button that ended a task in words; `/privacy` says duration decides nothing (`CONSENT_VERSION` 2026-11-28.4). Admin test lab lists each test's wrong buttons.
**Why this way:** `docs/notes/2026-11-28-2124-honza-one-try-no-points.md` (hard to explain, time pressure unfair, retries blurred the measurement).
**Blockers / risks:** Not hand-tested in a browser yet. One accidental click ends a test; check that wrong buttons feel like clear actions. A full run may now take more than 5 minutes.
**Next:** Hand-test every test in `/admin/tests` on desktop and phone: the good path, each listed wrong button, and that looking around does not end the test.
**Pitch angle:** "No stopwatch": nobody is rushed, and the rule fits in one sentence.

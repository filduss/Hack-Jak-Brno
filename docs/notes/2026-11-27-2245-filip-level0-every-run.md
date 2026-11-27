# Level 0 gate at the start of every run, not only the first
**Who:** filip · **When:** 2026-11-27 22:45 · **Type:** decision

**Context:** The gate was shown only until passed once (assessment-designer P5, and my note `2026-11-27-2155-filip-platform-flow-and-ui.md`). Filip wants it on every run: a retake must also begin with the check that the person can still operate the computer.

**Options:**
- First attempt only (old rule): saves ~10 s on retakes, but a retake months later never re-checks, and a "passed" flag can leak between people on shared computers.
- **Every run:** one short drag that anyone able to continue does in seconds; consistent start for every attempt.

**Outcome:** Every run starts with the gate. In code (`web/src/lib/session.ts`, `level0PassedForRun`) a pass counts only for the current run: it must be newer than the participant's last finished attempt. So:
- "Projít posouzení znovu" on the results page opens `/check`; typing `/workplace` after a finished run redirects to `/results`.
- A returning user who logs in still lands on their last results and retakes from there.
- Within one run nothing is asked twice (leaving after the gate and coming back goes straight to the workplace step; an unfinished assessment resumes).
No schema change. Updated to match: assessment-designer P5 and checklist, `plans/tests/README.md`, `plans/tests/level-0/L0-gate.md`, `plans/tests/shared/shell.md` (no `localStorage` "gate passed" flag), `docs/challenge.md`.

**Consequences:**
- Only the latest gate result per participant is stored; admin's "Potřebují osobní úvod" counts people whose latest gate was not passed. Gate history per run would need the result on `Attempt`.
- **To settle with Honza:** the platform already runs the gate as its own page (`/check`) before the workplace step, while `plans/tests/shared/shell.md` runs it inside the assessment shell. Pick one place, otherwise people do it twice. Also, the plans now specify a richer gate (tap, drag, type; 30 s; help) than the single drag built so far.

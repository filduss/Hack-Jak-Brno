# Test plan: staircase over 20 PC-like tasks, unified pass/ok/fail
**Who:** honza · **When:** 2026-11-27 21:48 · **Type:** decision

**Context:** We needed a common interface for the assessment tasks, a unified scoring scheme, and one task per DigComp area × level. The full plan is in `plans/tests/README.md`.

**Options:**
- Two fixed tasks per area (Intermediate, then Basic or Advanced), as first sketched in the assessment-designer agent: short, but no "stay at this level" outcome and no Highly advanced.
- Staircase with three outcomes (pass → up, ok → stay, fail → down), up to 3 tasks per area, one task per area × level (20) plus the Level 0 gate.

**Outcome:** The staircase. Tests only report a 0–1 score (plus a critical-error flag); the shell turns score + time into pass/ok/fail with one shared rule, so all 21 tests are comparable. DigComp itself has no scoring system, so we anchor on its levels and use its 8-level table (Table A3) to split each level into bottom (ok) and top (pass).

**Consequences:** The worst case is 7.5 min, so the runner has a 4.5-min soft budget, after which areas get one task each and a "low confidence" flag. L4 tasks only measure the "complex problem" part of Highly advanced, not leading others; we say so openly. The agent file (P6) must be updated to match.

**Pitch angle:** "Twenty 30-second situations from a real ward PC, adaptive like a language placement test, scored on the EU's own DigComp levels."

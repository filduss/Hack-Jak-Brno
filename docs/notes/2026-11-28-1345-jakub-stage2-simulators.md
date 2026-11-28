# Stage 2: 10 mock-PC tasks in a fixed order, in the Stage 1 UI
**Who:** Jakub · **When:** 2026-11-28 13:45 · **Type:** decision

**Context:** After the `main` merge, `/assessment` ran only the adaptive tests in the old frame ("💡 Pomoc" button, a 30 s limit that ended the task, area dots). Stage 1 had dropped out of the flow. The goal is one calm UI for the whole run.
**Options:**
- Keep the adaptive engine (5–15 tests) in the new UI: shorter for strong users, but the length is unpredictable and harder to explain on stage.
- Fixed list of 10 (chosen): the same run for everyone, 2 tasks per DigComp area, ordered easy to harder after the Stage 1 warm-up.
- Time limit that ends a task vs help without a limit (chosen): a novice is never thrown out; a stuck person can skip on their own.
**Outcome:**
- Flow: "Pracuji …" (position group, stored as before) → Stage 1 (6 Steps) → Stage 2 → save → `/results` → questionnaire.
- The 10 tasks are in `web/src/assessment/stages/stage2/list.ts`: the 5 NIS-window tests (A4-L1, A5-L1, A3-L2, A5-L2, A1-L3) plus A2-L1, A3-L1, A1-L2, A2-L2 and A4-L2. Those 5 were picked to cover every area twice: area 2 has no NIS test, and A4-L2 covers phishing, the top security risk. The other 11 tests stay on `/assessment/dev` (dev only) as a reference. `/assessment/dev/run` keeps the adaptive runner.
- `TestFrame` now renders `StageLayout wide`:
  - instruction (+ optional `hint`) in the "Úkol" panel;
  - the mock PC scaled to a card of constant size;
  - a neutral "✓ Hotovo" for 1.2 s, because the result may be wrong.
- There is no time limit (`timeLimitMs` → `helpAfterMs`, = `passTimeMs` or 20 s). After that time the help bar fades in, the test's own highlights appear, and "Přeskočit krok" becomes available.
- Scoring stays a plain rule (`engine/outcome.ts`): help shown counts as help used (×0.6, never "pass"), and skipped counts as fail.
- The texts of the 10 tasks were reworded: one action per title, context in `hint`, help as calm steps with "Ukazujeme vám…". "špatně" was removed from all help texts.
**Consequences:**
- The profile now tops out at "Středně pokročilá" in areas 2–5 and "Pokročilá" in area 1, because there are no L3/L4 tasks there.
- Scoring, `/results` and admin are unchanged (`estimateArea` takes any history). The seed still generates adaptive runs.
- Nothing new is stored, so `/privacy` is unchanged.
- `plans/tests/shared/*.md` still describe the old timer and "Pomoc"; this note supersedes them.
**Pitch angle:** "Nobody gets thrown out by a timer: after a while a calm tip appears, and anyone can skip. The same 10 everyday hospital situations for everyone, from locking the screen to checking an AI summary."

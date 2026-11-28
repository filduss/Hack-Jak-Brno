# One try per test, no points, no time limit, no help
**Who:** Honza · **When:** 2026-11-28 21:24 · **Type:** decision

**Context:** The round tests were graded with hidden points (100, −3/s after 5 s, −30 for help, pass ≥ 40, hard stop at 39 s) and wrong tries could be repeated (`docs/notes/2026-11-28-1618-honza-round-test-system.md`). Hand testing showed the rule is hard to explain, hard to tune, and puts time pressure on exactly the people we want to measure fairly (older staff, careful readers). Retrying also blurred the measurement: clicking through every option eventually "solves" a choice task.

**Options:**
- Keep points, tune the numbers: still a hidden stopwatch; still unexplainable in one sentence.
- Points without time (help only): help would be the only thing that lowers the score; no reason left for points at all.
- **One try, no time, no help (chosen):** solved = passed, anything else = not passed.

**Outcome:**
- No time limit, no points. Time decides nothing. Duration is still stored, for task tuning only, and `/privacy` says so (`CONSENT_VERSION` 2026-11-28.4).
- One try. A wrong answer (judged by `score.ts` at submit) or a **marked wrong button** ends the test at once and silently. Every end looks the same ("Pokračujeme dalším úkolem"); the results explain it later.
- Every test now marks its wrong buttons in one place, `WRONG_ACTIONS` in `score.ts` (id → a calm sentence for the results); the component calls `fail(id)`. The rule: a button that *does something* the task did not ask for is wrong (save, share, delete, print, export, italic, restart, call, cancel); looking around is free (menus, tabs, dialogs, selecting, zoom, "Zpět"); forms are judged only at Uložit/Hotovo/Odeslat. In troubleshooting (A5-L3) harmless diagnostics (reload, restart browser, clear cache) stay free.
- Bad solutions found and marked while reviewing all 20 tests:
  - A1-L1 mobile: Sdílet, Přejmenovat, Smazat (were "To teď není potřeba" toasts).
  - A2-L3: Zrušit; removing a colleague who belongs to the meeting (was unscored).
  - A3-L1: Kurzíva, Podtržení (were labelled "nefunkční").
  - A3-L3: an action the instruction did not ask for (flag, alert; was unscored).
  - A5-L1: restart the stuck job, **Zrušit všechny dokumenty** (was a good path; it cancels colleagues' prints too), cancel your own job, PDF export, Uložit, Kopírovat, mobile Sdílet.
  - A5-L2: Soubor → Tisk.
  - A5-L3: calling the helpdesk (was a retry with partial credit), joining FN-HOST or Kavarna-Free, airplane mode on, automatic time off.
- Help ("Nápověda") is removed from round tests: without points it would just hand out the answer. Stage 1 warm-up keeps its help. A quiet "Další úkol" button is always there for someone who is lost (counts as not passed).

**Consequences:**
- Removed: `engine/points.ts`, the 39 s limit, retry modes, retry notes, help texts and help highlights in all tests, `useRetryUnlock`, the points panels in the dev pages and admin test lab. The admin test lab now lists each test's marked wrong buttons.
- `tests/definitions.test.ts` checks every marked wrong button is wired to `fail()`; `tests/wrong-actions.ts` feeds the results page.
- Superseded: D4–D8 in `plans/round-tests/README.md`, the points/help/retry parts of `01-engine.md`, `02-shell.md`, `05-tests.md` and `.claude/agents/test-builder.md` (updated).
- Not changed: rounds (`engine/rounds.ts`), area level = highest level passed (`engine/estimate.ts`), the Level 0 gate on `/check` (its own 20 s inactivity rule).
- Risk: one accidental click ends a test. Mitigation: wrong buttons are only clear actions, never navigation; forms are editable until submit. Watch in hand testing.
- Open: a full run can now take longer than 5 minutes; measure it.

**Pitch angle:** "No stopwatch." Nobody is rushed; the rule fits in one sentence: you either did the task, or you didn't. Explainable by design (AI Act, GDPR Art. 22), and every wrong step is listed in code and shown in words on the results page.

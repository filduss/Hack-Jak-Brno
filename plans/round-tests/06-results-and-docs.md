# Phase 4: results texts, privacy, docs, and the hand-testing checkpoint

Goal: everything the person reads after the test matches the new rule (in seconds and words, never points), `/privacy` is true again, docs are current. Then a human hand-tests the desktop flow and tunes the numbers **before** the mobile work starts.

## 4.1 `web/src/assessment/result-detail.ts` (the "Podrobně" view)

1. `DetailRecord` (already changed in phase 3): `testId, variant, role, rawScore, criticalError, outcome, durationMs, skipped, helpUsed, endReason, wrongAttempts, layout, details`. No `points`, no `score`, no `passTimeMs`.
2. Remove the imports `HELP_SCORE_FACTOR`, `OK_SCORE`, `PASS_SCORE`; import `passDeadlineMs` from `./engine/points` and `TIME_LIMIT_MS` from `./config`.
3. Seconds helpers (floor, so the words agree with the rule at the boundary):
   ```ts
   const secs = (ms: number) => Math.max(1, Math.floor(ms / 1000));
   /** Last whole second that still passes, e.g. 25 (no help) / 15 (help) with the defaults. */
   export const passSeconds = (helpUsed: boolean) => Math.floor((passDeadlineMs(helpUsed) - 1) / 1000);
   ```
4. Rewrite `measureTask(r)`:
   ```ts
   export function measureTask(r: DetailRecord): Check[] {
     const out: Check[] = [];
     const withHelp = r.helpUsed ? " s nápovědou" : "";
     switch (r.endReason) {
       case "solved":
         out.push(info(r.outcome === "pass"
           ? `Vyřešili jste ho${withHelp} za ${secs(r.durationMs)} s, tedy včas.`
           : `Vyřešili jste ho${withHelp} za ${secs(r.durationMs)} s. Jako zvládnutý se počítá do ${passSeconds(r.helpUsed)} s${r.helpUsed ? " s nápovědou" : ""}.`));
         break;
       case "timeout":
         out.push(info(`Na úkol je nejvýš ${secs(TIME_LIMIT_MS)} s, pak se pokračuje dalším. Ukazuje to, co se vyplatí procvičit.`));
         break;
       case "skipped":
         out.push(info("Úkol jste přeskočili, proto „Ještě ne“. To je v pořádku, ukazuje to, co se vyplatí procvičit."));
         break;
       case "critical":
         out.push(info("Jeden krok byl rizikový pro pacienta nebo pro data, proto úkol hned skončil jako „Ještě ne“."));
         break;
     }
     if (r.wrongAttempts > 0) out.push(info(`Než jste úkol dokončili, vyzkoušeli jste i jiný postup (${r.wrongAttempts}×). Opravit se je v pořádku.`));
     return out;
   }
   ```
   For records without `endReason` (safety), fall back to `skipped ? "skipped" : outcome === "pass" ? "solved" : "timeout"`.
5. Rewrite `RULES_CS` (shown once at the top of "Podrobně"):
   ```ts
   export const RULES_CS: string[] = [
     `Úkol je zvládnutý, když ho vyřešíte nejvýš za ${passSeconds(false)} s. S nápovědou nejvýš za ${passSeconds(true)} s, protože nápověda ukáže cestu.`,
     `Když se něco nepovede, můžete to zkusit znovu. Na každý úkol je nejvýš ${secs(TIME_LIMIT_MS)} s, pak se pokračuje dalším.`,
     "Rizikový krok (třeba schválit cizí přihlášení nebo otevřít podvodný odkaz) úkol hned ukončí jako „Ještě ne“.",
     "V každé oblasti začínáte nejlehčím úkolem. Když se povede, přijde v té oblasti o stupeň těžší. Když ne, další úkol v ní už nebude.",
     "Úroveň oblasti je nejtěžší úkol, který se vám povedl.",
     "Nic dalšího neměříme: ani pohyb myši, ani váhání. Čas se počítá jen kvůli pravidlům výše.",
   ];
   ```
6. `areaReasonCs`: change "vyšel aspoň zčásti" → "se vám povedl" (both sentences). Keep the logic (old stored `ok` rows still count as solved). Keep `stepNoteCs` (in rounds the next task in an area is always harder; "Proto byl další úkol těžší." fits).
7. `result-detail.test.ts`: update expectations; add the boundary tests: solved at 25 999 ms without help → "za 25 s, tedy včas", outcome pass; at 26 000 ms → "za 26 s … do 25 s", outcome fail (build the records with `finalPoints`/`outcomeOf` so the test uses the real rule); with help 15 999 / 16 000 the same; `RULES_CS[0]` contains "25 s" and "15 s" with the default config.

## 4.2 `result-feedback.ts`, `/results`, admin

- `TaskStatus` stays (`solved` / `partly` / `not_yet`); new runs only produce `solved` (pass) and `not_yet` (fail); `partly` remains for old stored `ok` rows. No change needed; just verify with `grep -rn '"ok"' web/src` that nothing breaks.
- `TASK_LEVEL_CS.intermediate = "středně těžký úkol"`: fine.
- `/results` page and `task-breakdown.tsx`: read through once in the browser after a real run. Any sentence that talks about "starting with a medium task", "at most 3 tasks", "lighter task next" must go (grep: `středně těžk`, `nejvýš 3`, `lehčí`, `Zčásti`).
- Admin (`/admin`, `/admin/stages`, focus pages): no change expected (they read area levels and pass/fail). Open them with the new seed and check they render and numbers look plausible.

## 4.3 Privacy and consent (`web/src/app/privacy/page.tsx`, `web/src/lib/consent.ts`)

Duration now **decides** whether a task counts as solved, not only "for improving tasks". The notice must say so (CLAUDE.md: `/privacy` must stay true to the code; bump `CONSENT_VERSION` when its meaning changes).

- In the "what we store" section (currently: "…u každé úlohy, jak dopadla a jak dlouho trvala (délku jen kvůli vylepšování úloh)…") → "…u každé úlohy, jak dopadla a jak dlouho trvala (délka rozhoduje, zda se úloha počítá jako zvládnutá, a pomáhá nám úlohy vylepšovat)…".
- `DATA_MAP` row "Výsledky úloh a jejich délka" → `why`: "Váš výsledek (délka rozhoduje, zda je úloha zvládnutá) a kurzy, souhrny pro vedení, vylepšení úloh".
- The "Podrobný rozbor úkolů" row stays true (tab memory only).
- `CONSENT_VERSION`: increment the suffix of today's version (e.g. `"2026-11-28.2"` → `"2026-11-28.3"`; use the real current value + 1).
- Do **not** mention points on `/privacy` (they are an internal step of the rule; the rule itself is stated in seconds on the results page).

## 4.4 Docs

- `docs/challenge.md` → "Demo flow": replace "adaptive tests in a mock PC, 2–3 per area" by "tests in rounds: level 1 of all five areas, then the next level only where the person succeeded (up to 20 tasks); hidden time-and-help rule; a wrong try can be repaired; phone or computer". Update "MVP must-haves" line "~10 interactive tasks, 2 per DigComp area, adaptive Basic/Intermediate/Advanced" → "20 interactive tasks (5 areas × 4 levels), played in rounds".
- `plans/tests/README.md` and `plans/tests/shared/engine.md`, `shell.md`, `mock-os-kit.md`: add at the top `> **Superseded (2026-11-28):** scoring, timing, help and flow are now defined in plans/round-tests/. The task specs below are still the source for scenario intent and DigComp mapping.`
- `.claude/agents/test-builder.md` and `assessment-designer.md`: already updated; re-read and fix anything the implementation changed.
- Progress entries for phases 1–4 (one per phase, `docs/progress/`).
- Decision note only if you made a choice not covered by the plan.

## 4.5 Checkpoint: hand testing and tuning (a human, before phase 5)

Ask the teammate to do this; do not continue to phase 5 until they say the numbers are OK.

1. `cd web && npm run db:seed && npm run dev`. Use `/assessment/dev/run` (shows points and a per-test table) and the real `/assessment` (code `DEMO`).
2. Three runs by three different people if possible: one strong, one average, one rarely using a computer. Note per test: active time, help used, wrong tries, outcome.
3. Questions to answer: Are level-1 tests passable by a careful novice in ≤ 25 s? Does any test pass/fail unfairly because of reading time (long instructions on L3/L4)? What is the typical total time? (Worst case is ~13 min; the brief and assessment-designer P3 aim for ~5 min.)
4. Tune only in `config.ts`: `START_POINTS`, `GRACE_MS`, `POINTS_PER_SECOND`, `HELP_COST`, `PASS_POINTS`. `TIME_LIMIT_MS` and all texts follow automatically. Update the "default numbers" block in `engine/points.test.ts`.
5. If one test is too long to read in the grace period, prefer shortening its instruction/hint over changing the global numbers. If that is not enough, raise it with the team (a per-test grace period would be a design change: decision note first).
6. Record the findings and the final numbers in a progress entry and in `docs/pitch.md` (evidence bank: "typical run takes X min").

## 4.6 Done when

- [ ] A real desktop run shows correct "Podrobně" texts for pass, slow solve, help, timeout, skip, critical, and a solved-after-retry task.
- [ ] `grep -rniE "\bbod(y|ů|u)?\b" web/src/app web/src/assessment/result-detail.ts web/src/assessment/result-feedback.ts` finds no points shown to participants.
- [ ] `/privacy` updated, `CONSENT_VERSION` bumped, `npm test` (consent tests) green.
- [ ] Docs updated; checkpoint 4.5 done and recorded.
- [ ] Commits: `results: explain the round rule in seconds`, `privacy: duration decides the task result`, `docs: round-based tests`.

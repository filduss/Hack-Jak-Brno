# Result screen: quick and detailed view, task details only in the tab's memory
**Who:** Honza · **When:** 2026-11-28 14:48 · **Type:** decision

**Context:** The result screen should say precisely what the person did right and what not. One long page is too much for someone who just wants the gist and too little for someone who wants to know *why*. We want two views: a short one and a detailed one with "what you did, how it was measured, how to improve". The server stores only task + level + outcome per answer, so "what exactly you clicked" was not available after the run.

**Options:**
- Store the engine's task report (score, help, timing, details JSON) on `Answer`: works on every visit, but adds new stored fields about how a person behaved in each task. That cuts against data minimisation and needs new purposes, /privacy rows and probably a consent bump.
- Keep it in `sessionStorage`: survives a reload, but it is browser storage on a shared hospital computer and outlives "Odejít" unless cleaned up everywhere.
- **Keep it in the tab's JS memory only** (same pattern as the run pass in `run-gate.tsx`): nothing new on the server or on disk. A reload, "Odejít" or a new run drops it.

**Outcome:** Memory only. The runner hands the reports to `web/src/app/results/detail-store.ts` after a successful save. The code screen, Level 0 and "smazáno" clear it. The detailed view matches each report to the stored answer by position + test + outcome, so a stale report is never shown against another run.
- **Stručně** (default, `/results`): what went well (up to 3), "Kde je váš další krok" (up to 3 unsolved tasks, easiest first, each with a tip), the 5 areas, courses.
- **Podrobně** (`/results?zobrazeni=podrobne`): "Jak jsme měřili" (the actual thresholds from `assessment/config.ts`), then per area every task in the order shown. For each task: DigComp competence, "Co jste udělali" (per-test checks, e.g. which SBAR snippet went where, which address stayed in the e-mail, what the phishing link really pointed to), "Jak se to hodnotilo" (share correct, help ×0.6, time vs. the "Zvládnuto" limit, risky step), the tip, and what came next in the staircase. Each area closes with "Proč tato úroveň", the same rule as `engine/estimate.ts` in words.
- Explanations live in `web/src/assessment/result-detail.ts` (pure, tested over every variant of every test, no shaming words).
- We show "správně X % úkolu" as an explanation of the rule, not as points: no totals, no ranking, nothing shared.

**Consequences:** After a reload the detailed view still shows the order, outcomes, rules, reasons and tips, plus one line saying that the step-by-step part is gone because it is not stored. /privacy lists it as "neukládá se". No consent bump: nothing new is stored or sent. Timing is shown only to the person, only to explain the "Zvládnuto" rule, and nothing is inferred from it (AI Act Art. 5(1)(f)).

**Pitch angle:** "You see exactly what you did and why it counted, and that breakdown never leaves your screen. Close the tab and it's gone." Explainable scoring (AI Act Annex III caution) made visible to the employee.

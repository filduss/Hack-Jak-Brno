# Results screen: task-by-task feedback, DigComp levels, encouraging tone
**Who:** Honza · **When:** 2026-11-28 13:04 · **Type:** decision

**Context:** The results screen showed only 5 area levels and up to 3 courses. People did not learn what they had just done, which tasks went well, or how to do the others. People who scored low got no encouragement, and some staff are sensitive about their computer skills.

**Options:**
- Keep the 5-row profile and only improve the copy: cheap, but it still hides what to practise.
- Show DigComp competence scores (21 rows): precise, but overwhelming. The assessment-designer P1 rule forbids it.
- **Show each task the person actually met, grouped under the 5 areas, with its outcome, a tip, and one next step per area (chosen).** These are concrete situations ("Poznat podvodný e-mail"), not abstract scores.

**Outcome:** `web/src/assessment/result-feedback.ts`, a pure function over answers we already store (`taskId`, `outcome`), so there is no new data and `/privacy` stays true. The screen now has:
1. **Headline by tone.** It reuses the questionnaire bands (`followupBand`) for "first steps / good base / strong". The tone is wording only and is never shown as a label.
2. **"Co jste právě udělali".** It names DigComp 3.0 and explains the adaptive test: a task you don't finish is how the test is meant to work, because it shows where your next step is. This is the main morale lever, since everyone hits that ceiling by design.
3. **"Na tomhle můžete stavět".** Up to 3 solved tasks, hardest first. If nothing was solved: "Došli jste až na konec, a to se počítá."
4. **Area overview.** The rows link to the details below.
5. **"Úkol po úkolu".** Per area: what the area means in a hospital day, what the level means (DigComp Table 3 in plain Czech), each task with an icon and label (Zvládnuto / Zčásti / **Ještě ne**), a "Jak na to" tip for any task not fully solved, and one "Další krok", which is the competence statements one level up, condensed.
6. **SPIS link for everyone.** It is not tied to the score, so it does not stigmatise anyone. Nothing is recorded.

**Tone rules:** a unit test fails if the texts contain "špatně", "chyba", "neúspěch", "selhal" or "nezvládl". A task not solved is shown as "Ještě ne", following the growth-mindset idea of "not yet" instead of "failed". The icon is an open circle with an up arrow, not a cross, and the label is always shown, so colour alone never carries the meaning. The Highly advanced level never claims "leading others" (assessment-designer P5).

**Consequences:** tips are variant-independent rewrites of each test's help, so a new test needs an entry in `TASK_INFO`. The catalogue test enforces this. The page is longer than other screens, so one of the "one screen = one action" rules is consciously relaxed here: this is the screen people read at their own pace.

**Pitch angle:** "Nobody fails Myška. The test adapts until it finds your next step, then shows you how to take it." DigComp 3.0's own Box A2 recommends adapting the learning outcomes and being transparent about how they were used.

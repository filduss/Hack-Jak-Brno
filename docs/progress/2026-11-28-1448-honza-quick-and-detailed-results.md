# Result screen: "Stručně" and "Podrobně"
**Who:** Honza · **When:** 2026-11-28 14:48 · **Area:** frontend

**Done:** `/results` has a two-way switch. "Stručně" shows what went well, up to 3 next steps with a tip, the areas and courses. "Podrobně" explains the measuring rule and goes task by task: what the person did (per-test checks for all 20 tests), how it was scored (share correct, help, time, risky step), what came next and why the area got its level. Verified end to end in headless Chrome with a real run. A reload keeps everything except the step-by-step checks.
**Why this way:** Task reports stay only in the tab's memory, nothing new stored. See `docs/notes/2026-11-28-1448-honza-quick-and-detailed-results.md`.
**Blockers / risks:** Old answers and seeded data have no step-by-step part (by design). Check texts should get a quick read from a clinician mentor.
**Next:** Read through the Czech check texts with a nurse; consider a print-friendly detailed view.
**Pitch angle:** Precise, explainable feedback that never leaves the employee's screen.

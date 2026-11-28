# Results screen explains the test and shows how to improve
**Who:** Honza · **When:** 2026-11-28 13:04 · **Area:** frontend

**Done:** `/results` now shows a tone-adapted headline, a "what you just did" box (DigComp 3.0, adaptive test, private result), up to 3 strengths, the area overview (linked), and per area every task with Zvládnuto / Zčásti / Ještě ne, a "Jak na to" tip and one next step from DigComp. There is also a SPIS link for everyone. Content lives in `web/src/assessment/result-feedback.ts` (8 unit tests, including a check for shaming words). Checked with a weak and a strong seeded profile at 1280 px and 390 px.
**Why this way:** `docs/notes/2026-11-28-1304-honza-richer-result-feedback.md`
**Also found:** the merge `90747a3` left `web/src/app/assessment/page.tsx` broken (a `<div>` closed by `</>`, and `Screen` without an import). Filip fixed it the same way in `6afc1fc` (the pre-merge layout with `Screen wide tight`).
**Blockers / risks:** the tips are Czech drafts. They need a read-through by someone from FN Brno.
**Next:** a teammate reads the copy; maybe collapse the per-area details on phones if the page feels too long.
**Pitch angle:** "Nobody fails Myška. A task you haven't solved is shown as 'Ještě ne' (not yet), with how to do it next time."

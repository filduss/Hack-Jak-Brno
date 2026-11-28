# Five round tests remade: print queue, insert from e-mail, AI panel, mail review, conditional formatting
**Who:** Honza · **When:** 2026-11-28 20:06 · **Area:** frontend

**Done:** all on desktop and phone, with ≥ 3 variants and pure `score.ts` + tests:
- A5-L1 print-queue: cancel a stuck job so your document prints.
- A3-L2 insert-from-mail: copy two paragraphs from an e-mail into a report or circular.
- A1-L3: the AI summary is unmistakably from AI.
- A4-L3 review-mail: mark the problems in a colleague's read-only draft.
- A3-L4 conditional-format: values highlight themselves via a rule.

Also updated: registry, catalogue, "Podrobně" results, result tips, admin focus label, the round PDF label, and the plan sheets.

**Checks:**
- `vitest`: 49 files and 362 tests pass; `tsc` and lint are clean.
- In the dev sandbox at 1366×900 (desktop) and 390×844 (phone): screenshots of all five, plus click-throughs of the A5-L1 queue and the A3-L4 rule to "✓ Hotovo".

**Why this way:** `docs/notes/2026-11-28-2006-honza-remake-five-tests.md`

**Blockers / risks:** none of the five has been hand-timed against the 25 s pass mark. A3-L2 (two pastes) and A5-L1 (five steps) are the tightest.

**Next:** hand-time the five with a teammate; if A3-L2 is too slow, drop to one paste. The deploying teammate decides about reseeding the demo.

**Pitch angle:** tests changed after real hand testing. Show the AI panel and the conditional formatting as the "smart" tasks.

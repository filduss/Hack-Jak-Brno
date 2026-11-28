# A2-L3 is now "share a document with one colleague"
**Who:** Filip · **When:** 2026-11-28 21:40 · **Area:** frontend

**Done:** `A2-L3-share-document` replaces `A2-L3-meeting-settings` (desktop + mobile). Document window → Sdílet → dialog with Komu, read / read & write, and „Jen pozvaní lidé“ / „Kdokoli s odkazem“ (starts on the open link). Solved = shared to invited people only. Registry, catalogue, result detail and result feedback texts, specs updated. Typecheck, lint and 266 unit tests pass; flow checked by hand in `/assessment/dev` (right and wrong answer, mobile 390). Ported to one-try grading after rebasing on Honza's change: no help, no retry, `WRONG_ACTIONS = {}`.
**Why this way:** `docs/notes/2026-11-28-2140-filip-a2-l3-share-document.md`
**Blockers / risks:** none
**Next:** hand test on a real phone; check the A2 level ladder still feels like steps (L3 one setting, L4 per-group rights).

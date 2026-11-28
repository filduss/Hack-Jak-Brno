# Stage 2: mock-PC tasks in the Stage UI, Stage 1 back in the flow
**Who:** Jakub · **When:** 2026-11-28 13:45 · **Area:** frontend

**Done:** `/assessment` runs "Pracuji …" → Stage 1 → 10 fixed mock-PC tasks → save → `/results`. Every task uses the Stage layout: "Úkol" panel, a card of constant size, and the help bar with "Přeskočit krok" after `helpAfterMs`. "Pomoc" and the time limit are gone. The position-group question moved into `shell/RoleQuestion.tsx`, shared with the dev run. tsc, lint and 299 tests pass; new tests check the list (catalogue ids, 2 per area, rising levels) and skip = fail.
**Why this way:** `docs/notes/2026-11-28-1345-jakub-stage2-simulators.md`.
**Blockers / risks:** Not clicked through in a browser yet. On a 1366×768 laptop the mock PC will be small (the card shares the height with the panel and the reserved help space). `stage1/steps.tsx` has `helpAfterMs: 1_000` on every Step (someone set it, maybe for testing).
**Next:** Full browser run at 1920×1080 and 1366×768, then decide the Stage 1 help timeouts.

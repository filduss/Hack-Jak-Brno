# Stage 1 "Warm-Up" on /assessment
**Who:** Jakub · **When:** 2026-11-28 10:43 · **Area:** frontend

**Done:** `/assessment` now runs Stage 1: 5 Steps (hover → radio → checkboxes + dropdown → focus + type → scroll + drag), then a "Hotovo" screen. A new shared `StageLayout` puts a progress bar on top, the task text centred under it and the Step content centred below, on a white page that does not scroll. tsc, lint and the 253 vitest tests pass.
**Why this way:** see `docs/notes/2026-11-28-1043-jakub-stage1-warmup.md`: Stage 1 only, nothing stored, layout used only by Stage 1 for now.
**Blockers / risks:** Not yet clicked through in a browser at 1280×720, keyboard only or with touch. The real flow no longer finishes attempts, so `/results` shows only seed data.
**Next:** Check the five Steps in a browser, then decide how Stage 1 hands over to the later Stages (existing tests) and whether its Steps are recorded.

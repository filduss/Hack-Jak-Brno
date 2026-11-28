# Stage 1: moving circle to trace, checkbox and dropdown split
**Who:** Jakub · **When:** 2026-11-28 11:21 · **Area:** frontend

**Done:** Stage 1 now has 6 Steps (updates `2026-11-28-1043-jakub-stage1-warmup.md`). Step 1 is a slowly moving circle on a figure-eight path. The user keeps the pointer on it for 1 s in total, a ring inside fills as the time adds up, and leaving only pauses the fill. The checkboxes are a plain list (box + text, one under another), and the dropdown is its own Step 4. The task card and the assignment panel are separate zones, and every finished Step stays visible and locked for 1.2 s.
**Why this way:** The old hover card was usually under the cursor already, so it tested nothing. A moving target tests real pointer control. The split keeps one action per Step.
**Blockers / risks:** Not checked in a browser yet. Keyboard users pass Step 1 by focusing the circle (Tab); with a finger it is held on the circle. With reduced motion the circle stands still.
**Next:** Click through all 6 Steps at 1280×720.

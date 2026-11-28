# Admin round tabs: arrow buttons instead of free scrolling
**Who:** filip · **When:** 2026-11-28 08:45 · **Type:** decision

**Context:** The admin has one tab per survey round (`docs/notes/2026-11-28-0016-filip-survey-rounds.md`). With many rounds the strip scrolled freely sideways, which felt odd, and also scrolled up and down by a pixel: the active tab's underline stuck out 1 px (`-mb-px`), and an `overflow-x` container scrolls the other axis too.
**Options:**
- Free scrolling strip (the first version): hides rounds off-screen, drifts on wheel or trackpad.
- Two fixed sections "Přehled | Průzkumy" with a list of rounds (master–detail). Built and tried, then dropped: Filip prefers the tabs, one per round.
- Tabs with arrow buttons (chosen), as in browser tab strips and scrollable tab bars.
**Outcome:** `web/src/app/admin/tab-strip.tsx`. The row never scrolls by wheel, trackpad or swipe, and never vertically (the hairline is an inset shadow, so the underline no longer overhangs). When the tabs don't fit, ‹ › buttons (44 px) page through them, always stopping on a whole tab. Each arrow greys out at its end, and the edge fades where more tabs are hidden. The current tab is centred on load, and keyboard focus still reaches every tab. On a phone the header shortens to "Správa" so it stays on one line.
**Consequences:** none for data or routes. With dozens of rounds, paging through tabs gets slow; then consider grouping older rounds by year.

# Admin on phones and tablets: cards instead of wide tables, sticky top bar
**Who:** honza · **When:** 2026-11-28 14:41 · **Type:** decision

**Context:** The admin pages were desktop layouts. Three tables (workplaces on a round, the overview's trend table, workplaces on the stages page) need about 830 px and scrolled sideways inside their box on phones and tablets. The top bar scrolled away on long pages, and share bars squeezed their labels. Plan: `plans/admin-mobile.md`.
**Options:**
- Keep the tables with sideways scrolling: the numbers that matter (last columns, "Co chybí") were hidden off-screen.
- Drop columns on small screens: loses data the manager needs.
- A card per row with the same numbers below 1024 px, the table from 1024 px up: everything visible, nothing scrolls sideways.
**Outcome:** Cards (`DataCard` / `DataCards` / `areaRows` in `web/src/app/admin/parts.tsx`), one column on phones and two on tablets. The table is hidden there with `display:none`, so screen readers don't hear the data twice. The workplace cards keep the same tint as the table cells; the number carries the meaning. The breakpoint is `lg`, not `md` as planned: at 768 px the tables were still clipped. The mobile top bar (`mobile-menu.tsx`) is sticky, and the menu opens over the page, scrolls on its own and closes on a link, Escape or a tap outside. Stage-page anchors got a `scroll-mt-24` offset so headings aren't hidden under the bar. Smaller fixes: share bars stack on phones, the questionnaire preview and focus cards use less padding, and the stages jump links form a 2-column grid. The stages footnote no longer says "in the last column", since phones have no columns.
**Consequences:** No page scrolls sideways at 390, 768, 1024 or 1366 px (checked). A new wide table should get a `DataCard` twin the same way.
**Pitch angle:** A head nurse can check the department's results on a phone between shifts.

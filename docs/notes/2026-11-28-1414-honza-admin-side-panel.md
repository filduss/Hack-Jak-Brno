# Admin navigation: side panel instead of a tab row
**Who:** honza · **When:** 2026-11-28 14:14 · **Type:** decision

**Context:** The admin tab row mixed three kinds of things: "Přehled", two pages that are not one round ("Stupně připravenosti", "Dotazník po testu"), and one tab per round. With more rounds the row needed arrow paging (`tab-strip.tsx`, see `2026-11-28-0845-filip-admin-navigation.md`), and the two odd pages read as if they were rounds.
**Options:**
- Keep the tabs, move the two pages to a link row under the header: tried, it floated between header and tabs and looked like the round picker on the stages page.
- Side panel grouped by purpose: room for a growing round list, shows each round's status and dates, and the grouping explains itself.
**Outcome:** Side panel (`web/src/app/admin/admin-nav.tsx`), three groups: **Výsledky** (Přehled, Stupně připravenosti), **Náhledy** (Dotazník po testu), **Průzkumy** (Nový průzkum, then every round with status and dates). The rounds go last because that list keeps growing and the fixed items should stay in view. Odhlásit is pinned at the bottom of the panel. The current page has a tint, bold text and an accent bar (not colour alone). Below 1280 px (tablets, phones) the panel becomes a top bar: logo, "Nabídka" button that opens the same list in place, and Odhlásit, which stays visible because computers are shared. The sidebar starts at `xl` because at 1024 px it squeezed the readiness ladder; 1366 px hospital laptops still get it.
**Consequences:** `tab-strip.tsx` is deleted (no paging needed: the panel scrolls on its own). `AdminFrame` keeps its props, so no page changed. The phone menu is the only new client code (open/close state).
**Pitch angle:** The manager sees every survey with its status at a glance; results, previews and survey management are clearly separated.

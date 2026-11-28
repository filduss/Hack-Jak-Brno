# Compact admin with folding sections
**Who:** Honza · **When:** 2026-11-28 15:10 · **Type:** decision

**Context:** The admin pages (ended round, "Stupně připravenosti") were several screens long, with every explanation, method note and detail list visible at once and no way to hide any of it.
**Options:**
- (a) Separate "detail" subpages: more navigation, and printing loses content.
- (b) Client-side tabs: needs JS and hides the page structure.
- (c) Native `<details>` folds with a one-line teaser in the closed header (chosen).
**Outcome:** (c). It works without JS, with keyboard and screen readers, and the open state is announced natively. Closed headers act as the table of contents, so the "Obsah stránky" jump nav on the stages page was removed as redundant (the ids stay, old `#…` links still work). "Rozbalit vše" opens or closes everything; `PrintUnfold` opens all folds while printing. No text was deleted: long intros moved into "Co to znamená?" links.
- The open/closed state is deliberately **not stored** (no localStorage or cookie): store less, and the pages are short once folded.
- Teasers show only numbers the page already shows. A suppressed feedback round says "Méně než 5 odpovědí, skryto", never the real count. Workplace teasers count workplaces, never people.
- The side navigation shows planned and running rounds plus the 3 newest ended ones; older ones sit in "Starší průzkumy (n)", open when the current page is among them.
- Overview: the five big charts moved into a fold; the visible part is `AreaMeters` for the newest round.
- Questionnaire preview: three per-band question lists became one list for the selected band (same information).
**Consequences:** New admin text follows the rule "an intro is one short sentence; anything longer goes into `help`/`More`". Building blocks: `admin/fold.tsx`, `admin/fold-controls.tsx`. No data or `/privacy` changes.
**Pitch angle:** A manager sees the answer in the first screen; the method and sources are one click away, never gone.

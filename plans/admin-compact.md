# Plan: compact admin with folding sections

Self-contained task brief. Read the root `CLAUDE.md` first (UI principles, privacy rules, documentation system). This plan does not repeat all of it.

## Goal
The admin pages show every explanation, method note and detail list at once, and nothing can be hidden. The ended-round page and "Stupně připravenosti" are several screens long. Goal: **every page opens with its key message in the first screen, and the rest sits in folded sections whose closed headers still say what is inside.** No information is deleted: every sentence that exists today must still be on the page, visible or one click away. The page also gets a "Rozbalit vše" button and prints fully expanded.

Principle for every page:
1. **Visible:** heading, one short line, the headline result, the main action.
2. **Folded, with a teaser:** secondary sections (tables, feedback, mentors, method). The closed header shows a one-line summary ("12 pracovišť s výsledky, 2 skrytá").
3. **"Co to znamená?" links:** long intros, method paragraphs, citations, privacy explanations.

## Rules that apply (from CLAUDE.md)
- Colours only from tokens in `web/src/app/globals.css`. Building blocks from `web/src/components/ui.tsx`. Light theme only.
- 18 px base, touch targets ≥ 44 px (`min-h-11`), main buttons ≥ 56 px. Meaning never by colour alone. Plain Czech, formal "vy", no jargon.
- **Privacy:** aggregates only, nothing below `MIN_GROUP_SIZE`, and never the exact small count. A teaser shows only numbers the page already shows. In particular, when feedback is suppressed the teaser says "méně než 5 odpovědí", never `feedback.responses`.
- No new dependencies, no third-party scripts. **Use native `<details>/<summary>`**: it works without JS, with keyboard and screen readers, and the open/closed state is announced natively.
- **Do not save which sections are open** (no localStorage, no cookie). CLAUDE.md says to store less when in doubt, and the pages are short enough once folded. Log this as a deliberate cut in the note.
- Prettier at **120 columns**: `npx prettier --print-width 120 --write <files>` (the repo has no config, and a bare `npx prettier` reformats at 80).
- Tailwind v4. Breakpoints `sm` 640, `md` 768, `lg` 1024, `xl` 1280. The mobile work from `plans/admin-mobile.md` is done: keep the card twins of the tables (`DataCard`, `DataCards`) and the mobile menu as they are.

## Step 1: fold building blocks (`web/src/app/admin/fold.tsx`, new, server component)

Three components plus a small client file. **Named Tailwind groups** (`group/section`, `group/card`, `group/more`) keep a nested chevron from turning when its outer fold opens. Never nest a component inside the same kind (More in More, FoldCard in FoldCard).

```tsx
// Folding parts for the admin pages: native <details>, so they work without JS and with any keyboard
// or screen reader. A closed fold still says what is inside (title + teaser). `data-fold` lets
// "Rozbalit vše" and printing find them (fold-controls.tsx).
import type { ReactNode } from "react";

const RESET = "cursor-pointer list-none [&::-webkit-details-marker]:hidden";

function Chevron({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
      strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-ink-muted transition-transform ${className}`}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/** A whole page section that folds. Consecutive FoldSections read as a ruled list. */
export function FoldSection({ id, title, teaser, open = false, children }: {
  id?: string; title: string; teaser?: ReactNode; open?: boolean; children: ReactNode;
}) {
  return (
    <details id={id} open={open} data-fold className="group/section mt-8 scroll-mt-24 border-t border-line pt-2 xl:scroll-mt-6">
      <summary className={`${RESET} -mx-3 flex min-h-14 items-center justify-between gap-4 rounded-2xl px-3 py-3 hover:bg-surface`}>
        <span className="min-w-0">
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          {teaser && <span className="mt-0.5 block text-base text-ink-muted">{teaser}</span>}
        </span>
        <Chevron className="size-6 group-open/section:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

/** One item of an accordion list (focus areas, improvement areas). Put it inside an <li>. */
export function FoldCard({ title, teaser, aside, open = false, children }: {
  title: ReactNode; teaser?: ReactNode; aside?: ReactNode; open?: boolean; children: ReactNode;
}) {
  return (
    <details open={open} data-fold className="group/card rounded-3xl border border-line bg-surface break-inside-avoid">
      <summary className={`${RESET} flex min-h-14 items-center gap-3 rounded-3xl px-5 py-4 sm:px-6`}>
        <span className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold">{title}</h3>
          {teaser && <span className="mt-0.5 block text-base text-ink-muted">{teaser}</span>}
        </span>
        {aside}
        <Chevron className="size-6 group-open/card:rotate-180" />
      </summary>
      <div className="border-t border-line px-5 pt-4 pb-5 sm:px-6">{children}</div>
    </details>
  );
}

/** Small accent link that unfolds extra text in place: method notes, sources, long explanations. */
export function More({ label = "Co to znamená?", className = "mt-2", children }: {
  label?: string; className?: string; children: ReactNode;
}) {
  return (
    <details data-fold className={`group/more ${className}`}>
      <summary className={`${RESET} inline-flex min-h-11 items-center gap-1.5 rounded-xl text-base font-medium text-accent`}>
        {label}
        <Chevron className="size-5 group-open/more:rotate-180" />
      </summary>
      <div className="mt-1 space-y-2 text-base text-ink-muted">{children}</div>
    </details>
  );
}
```

The HTML spec allows one heading inside `<summary>`, so `h2`/`h3` stay real headings. Keep the global focus ring (do not add `outline-none`).

**`web/src/app/admin/fold-controls.tsx`** (new, `"use client"`):
- `FoldAll`: a quiet button (`inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-accent hover:bg-accent-soft no-print`). On click it takes `document.querySelectorAll<HTMLDetailsElement>("main details[data-fold]")`. If any is closed, it opens all, otherwise it closes all. The label is "Rozbalit vše" or "Sbalit vše" from state, worked out again on every click, so manual toggles never make it lie for more than one click.
- `PrintUnfold`: renders `null`. In a `useEffect` it adds `beforeprint` (remember the closed `details`, open them) and `afterprint` (close them again) listeners on `window` and removes them on cleanup. Render it once inside `AdminFrame` (`parts.tsx`), so every admin page prints in full.

**Helper in `parts.tsx`:** `export function countCs(n: number, [one, few, many]: [string, string, string])` returns `"1 člověk"`, `"3 lidé"`, `"7 lidí"` (2–4 → few, else many). Use it for every teaser count, and replace the inline plural in `PrerequisitesCard`.

**Compact stats (`parts.tsx`):** `StatRow` → `mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3`. `Stat` → `px-5 py-3`, value `text-3xl`. `Section` → `mt-10` (from `mt-12`), and it gets an optional `help?: ReactNode` prop rendered as `<More>{help}</More>` under the intro. Rule from now on: **an intro is one short sentence; anything longer goes into `help`.**

Replace the two hand-written `<details>` (overview "Zobrazit čísla v tabulce", focus "Další oblasti") with the new parts, as described below.

## Step 2: navigation (`admin-nav.tsx`)
The round list keeps growing. In the "Průzkumy" group show: "Nový průzkum", every planned and running round, and the **3 newest ended rounds** (`listRounds` is newest first). Older ended rounds go into a `<li><details>` with the summary "Starší průzkumy (n)" styled like an `Item` row (`min-h-12 px-3 text-base text-ink-muted`, chevron, `group/nav` + `group-open/nav:rotate-180`). Pass `open` when the active round is among them, so the current page is never hidden. No `data-fold` here (FoldAll only touches `main`). Same markup in the side panel and in the phone menu, because both render `AdminNav`.

## Step 3: overview (`web/src/app/admin/page.tsx`)
Today: 5 large chart cards (about 3 screens) plus the table fold.

New order:
1. `Heading` "Přehled". `Lead`: "Vývoj digitálních dovedností mezi průzkumy." Move "Jen souhrny, nikdy výsledky jednotlivců." into a `More` under the lead, or keep it as a second short muted line. It is a privacy promise, so it must stay on the page.
2. Running-round links: unchanged.
3. Compact `StatRow`: unchanged content.
4. `Section` "Kolik lidí potřebuje podporu", intro `Nejnovější průzkum: ${trend.at(-1).name}.`, `help={NEED_SUPPORT_EXPLAINED}`. Content: **reuse `AreaMeters`** with `now = trend.at(-1).summary.needSupportPct` and `before = trend.at(-2)?.summary.needSupportPct`. That gives the same latest % and "minule x %" as the cards, in 5 compact rows.
5. `More label="Vývoj v grafech"` with the existing chart grid (`ul` of `TrendChart`s), and the sentence "Nejnovější průzkum je zvýrazněný." as its first line. Drop the big `text-3xl` number from the chart cards (it is now in the meters), but keep the area name.
6. `More label="Čísla v tabulce"`, containing `<TrendTable rows={endedRows} />` (as today).

Empty states are unchanged.

## Step 4: one round (`web/src/app/admin/rounds/[id]/page.tsx` + `focus-parts.tsx` + `followup-parts.tsx`)

### Header (all statuses)
A flex row: `Heading` + `Lead` on the left. On the right: "Upravit" (as today) and `<FoldAll />`, the latter only for ended rounds.

### Planned / running
The code card stays. The running count goes into the compact `StatRow`. "Výsledky se ukážou po skončení průzkumu, aby…" stays as one muted line. The "Ukončit průzkum teď" action is unchanged.

### Ended: target layout
```
Zima 2026                                   Upravit · Rozbalit vše
Ukončený · 1.–14. 11. 2026
[Dokončená posouzení 84] [Potřebují osobní úvod 3]
Na co se zaměřit                               (Section, always visible)
  Cíl: úroveň Středně pokročilá.  Co to znamená? ▾
  [accent box: Začněte oblastí Bezpečnost. …]                 (unchanged)
  [attention card: Nejdřív základy: osobní úvod · 3 lidé]     (shortened, see below)
  ▾ 1. Bezpečnost   62 % lidí potřebuje podporu   [Hlavní priorita]   (open)
  ▸ 2. Komunikace   48 % …                        [Doporučeno]
  ▸ 3. …
  Na čem stavět: Informace (12 %), …   Co s tím ▾
▸ Oblasti            Nejvíc podpory potřebuje Bezpečnost (62 %)
▸ Pracoviště         9 pracovišť s výsledky, 2 skrytá
▸ Zpětná vazba       41 dotazníků · průměr 4,2 z 5
▸ Zájemci o roli IT mentora    3 lidé
Stupně připravenosti tohoto průzkumu ›
Kód … už nefunguje.          [Smazat průzkum]
```

### `FocusSection` (`focus-parts.tsx`)
- `Section` intro: "Cíl pro běžnou práci v novém NIS je úroveň Středně pokročilá." `help` holds (a) the full `TARGET_LEVEL_CS` and (b) the whole "Jak vznikají: …" paragraph that today closes the section. Remove that paragraph from the bottom.
- The headline box stays as it is.
- `PrerequisitesCard`: keep the attention card, the heading and the count. Visible: "Neprošli úvodním vyzkoušením s myší, takže se k úlohám nedostali a podíly výše o nich nic neříkají." Then `<More label="Co udělat">` with `PREREQUISITES.textCs` + `(ref)` and the actions list. Inside the attention card the More text must read on `attention-soft`: give its `div` `text-ink` through `className`, or accept `text-ink-muted`, which is still AA on `#fbf0e2`. Check the contrast.
- Focus points: **every point becomes a `FoldCard`** in the `<ol>`. Only the first has `open`. Remove `EXPANDED` and the "Další oblasti" details. Each `<li>` wraps one `FoldCard`:
  - `title`: `<><span className="text-ink-muted">{order}. </span>{p.nameCs}</>`
  - `teaser`: `${p.pct} % lidí potřebuje podporu`
  - `aside`: `<PriorityChip>` (the text label carries the meaning, colour only helps)
  - body, in order: `p.guide.whyCs` (muted); the facts list (Vývoj / Kde nejvíc / Nejčastěji zatím nezvládnutá situace) unchanged; **"Co udělat"** as a heading + list, unchanged including the course link; then `<More label={`Co má zvládat podle DigComp 3.0 (${p.guide.targets.length})`}>` with the targets list (ref chips + text). The two-column grid goes away, because the targets are now folded.
- Strengths: one compact card with "Na čem stavět: …" on one line, and `<More label="Co s tím">{STRENGTH_NOTE_CS}</More>`.

### `EndedResults` in the round page
- "Oblasti" → `FoldSection id="oblasti"`. Teaser: the area with the highest `needSupportPct` (ties: the first in `AREAS`): `Nejvíc podpory potřebuje ${name} (${pct} %)`. Content: a `More` with `NEED_SUPPORT_EXPLAINED` and the "„Minule“ je průzkum …" sentence, then `AreaMeters`.
- "Pracoviště" → `FoldSection id="pracoviste"`. Teaser: `${countCs(shown, ["pracoviště s výsledky", "pracoviště s výsledky", "pracovišť s výsledky"])}`, plus `, ${hidden} skrytá/skrytých` when some are suppressed. Count from `results.workplaces`: shown = `respondents > 0 && !suppressed`, hidden = `suppressed`. These are counts of workplaces, never of people. Content: the privacy sentence as a `More`, then `WorkplaceTable`.
- The stages link, the code line and delete stay as they are.

### `FollowupResults` (`followup-parts.tsx`)
- "Zpětná vazba k posouzení" → `FoldSection id="zpetna-vazba"`. Teaser: when suppressed, `Méně než ${MIN_GROUP_SIZE} odpovědí, skryto` (**never the real count**). Otherwise `${countCs(responses, ["dotazník", "dotazníky", "dotazníků"])}` plus ` · průměr ${avg} z 5` when `ratings` exists. First line inside: the current intro ("Z krátkého nepovinného dotazníku…").
  - The feelings note "Ptáme se jen lidí, kterým úlohy šly hůř…" → `More` under the h3.
  - "Vzkazy": show the first 3 comments, the rest in `<More label={`Další vzkazy (${rest})`}>`. Use `text-ink` on the comment cards inside More (they are content, not notes).
- "Zájemci o roli IT mentora" → `FoldSection id="mentori"`. Teaser: `countCs(n, ["člověk", "lidé", "lidí"])` or "Nikdo se nepřihlásil". Intro shortened to "Lidé, kteří se sami přihlásili, že chtějí kolegům pomáhat s novým systémem." The rest of today's intro (voluntary, consent, not linked, remove on withdrawal) goes into `More`. **Keep the removal instruction text.** It is the consent-withdrawal process.

## Step 5: "Stupně připravenosti" (`web/src/app/admin/emram-tab.tsx`, `stages/page.tsx`)
- `stages/page.tsx`: put `<FoldAll />` to the right of the `Heading` (flex row as on the round page). The round pills stay.
- `GuessNotice`: keep the attention box with the bold line "Kvalifikovaný odhad, ne přesné měření." visible. Put the rest of the text into `<More label="Proč jen odhad">` inside the box (same contrast check as above).
- **Remove the "Obsah stránky" jump nav and `SECTIONS`.** With sections folded, the page is short and the closed headers are the table of contents. Keep the ids on the new folds, so old `#…` links still scroll.
- "Výsledek": stays a visible section (`Part`). It is the headline. Card and ladder unchanged.
- "Jak se dostat na stupeň N": stays visible. Intro unchanged (it states that nothing is assigned automatically, an Art. 22 point).
  - `ImprovePlan` "Co můžete udělat" card: list only `s.textCs`. Below it, `<More label="Odkud kroky pocházejí">` with an `<ol className="list-decimal pl-5">` of `s.sourceCs` in the same order, under the level subheading when there are several levels.
  - Per-area cards → `FoldCard` in the `<ol>`, only the first `open`. `title`: `areaName(area)`. `teaser`: `Oblast ${area} z 5`, plus for the first gap with a number ` · dnes ${currentPct} %, cíl ${targetPct} %`. `aside`: for `i === 0 && plans.length > 1` a chip with the text "Začněte tady" (`rounded-full border border-accent bg-accent-soft px-3 py-0.5 text-sm font-semibold text-accent`). Body: the gap list (unchanged), the course line (unchanged), and the skills list inside `<More label={`Co mají lidé zvládnout (DigComp 3.0, úroveň „${AREA_LEVEL_LABEL_CS[level]}“)`}>`.
- "Pracoviště" → `FoldSection id="pracoviste"`. Teaser: `countCs(ok, …pracovišť…)` + ` · nejnižší stupeň ${min}` (+ hidden count, as on the round page). Content unchanged: table/cards, footnote, "Zatím bez odpovědí", distribution, hidden count.
- A visible `h2` "O odhadu" (`mt-10 text-2xl font-semibold`), then an `<ul className="mt-4 space-y-3">` of three closed `FoldCard`s (each in an `<li>`), with their content unchanged:
  - "Jak zpřesnit odhad", teaser "4 tipy pro přesnější výsledek". Its intro sentence goes first in the body.
  - "Jak se stupeň počítá", teaser "Platí nejslabší oblast, stupně 0 až 7".
  - "Zdroje", teaser "DigComp 3.0 a HIMSS EMRAM".
- `Part` is still used for the two visible sections. Delete it if it ends up unused.

## Step 6: questionnaire preview (`questionnaire/page.tsx`, `simulator.tsx`)
- `Lead`: "Pár nepovinných otázek hned po úkolech, než se zaměstnanec dozví výsledek." Below it, `<More label="Jak se otázky vybírají">` with "Které dostane, určuje jednoduché pravidlo podle jeho úrovní. Skupinu nikdo nevidí a o ničem nerozhoduje, jen vybírá otázky."
- Band radio cards: name + rule only. Remove the per-card question list. Under the `fieldset`, show **one** list for the selected band: `<h3>Otázky pro skupinu „{name}“</h3>` + the numbered `questions`. Three lists become one, and the information is the same (it switches with the selection).
- The simulator frame and the summary are unchanged.

## Step 7: new / edit round, login
Already short. **Check only**: the Lead is one line, nothing to fold. No change expected.

## Content checklist (nothing may disappear)
Before you finish, go through this list and confirm that every text is still reachable (visible or in a fold). Then `git diff` the Czech strings: a removed string must reappear elsewhere in the diff.
- Overview: lead privacy sentence, `NEED_SUPPORT_EXPLAINED`, "Nejnovější průzkum je zvýrazněný", the charts, the table, both empty states.
- Round: `TARGET_LEVEL_CS`, "Jak vznikají…" paragraph, all focus facts, DigComp targets, actions, course links, prerequisites text + ref + actions, strengths + `STRENGTH_NOTE_CS`, area meters + "minule", workplace privacy sentence, feedback intro, star distribution, feelings + note, all comments, mentor intro (full), mentor contacts + remove, code line, delete.
- Stages: the full guess notice, ladder, steps + all sources, area gaps, skills, courses, workplace table + footnote + distribution + hidden + no-data, the 4 tips, the stage rules + level mapping note, both sources with licence and the HIMSS trademark line.
- Questionnaire: full lead, all 3 rules, all question lists (via selection).

## Docs (CLAUDE.md documentation system)
- File names `YYYY-MM-DD-HHMM-honza-<slug>.md`, timestamp from `date +%Y-%m-%d-%H%M`.
- Note `docs/notes/…-honza-admin-compact.md` (Type: decision). Context: admin too long, no way to hide text. Options: (a) separate "detail" subpages: more navigation, and print loses content; (b) client tabs: needs JS, hides structure; (c) native `<details>` folds with teasers (chosen: no JS, accessible, prints with `PrintUnfold`, closed headers act as the table of contents). Also: the stages jump nav removed as redundant; open state deliberately not stored (store less); nav shows 3 newest ended rounds. Pitch angle: "A manager sees the answer in the first screen; the method and sources are one click away, never gone."
- Progress entry `docs/progress/…-honza-admin-compact.md` using the progress template.
- If `/privacy` or `CLAUDE.md` mention admin layout details that changed, update them. Probably none: no data changes.

## Verification
1. From `web/`: `npx tsc --noEmit`, `npx eslint src/app/admin`, `npx prettier --print-width 120 --check <touched files>`, `npm test`.
2. Screenshots with Playwright as in `plans/admin-mobile.md` → Verification step 2 (scratch install, cached chromium, dev server on 3000 or `npx next dev -p 3123`, password `digitalready`, wait for `networkidle` + 1 s).
3. At **390 and 1366 px** capture: overview, an ended round (closed, and after clicking "Rozbalit vše"), a running round, `/admin/stages` (closed + expanded), `/admin/questionnaire` (switch bands).
4. Check: the first screen of an ended round at 1366 px shows the heading, the stats, the focus headline and the first focus card. Every fold opens with mouse, Enter and Space. The chevrons of nested `More`s don't turn when the outer fold opens. `document.documentElement.scrollWidth <= window.innerWidth` everywhere. `page.emulateMedia({ media: "print" })` alone does not fire `beforeprint`, so test `PrintUnfold` with `page.evaluate(() => window.dispatchEvent(new Event("beforeprint")))` and assert that all `details` are open.
5. Privacy: with a suppressed feedback round (fewer than 5 answers) the teaser shows "Méně než 5 odpovědí", not a number.
6. Don't commit, push or deploy unless the user asks.

# Plan: mobile view for every admin page

Self-contained task brief. Read the root `CLAUDE.md` first (UI principles, privacy rules, documentation system); this plan does not repeat all of it.

## Context
The admin has a new side panel navigation (may still be uncommitted: `web/src/app/admin/parts.tsx` → `AdminFrame`, `web/src/app/admin/admin-nav.tsx`, `web/src/app/admin/mobile-menu.tsx`; the old `tab-strip.tsx` is deleted). From 1280 px (`xl`) it is a left sidebar; below that it is a top bar with logo, a "Nabídka" button that opens the same list, and "Odhlásit". **Do not redesign the navigation**, only make it work better on phones (Step 1).

The pages themselves are still desktop layouts: three wide tables scroll sideways on a phone, share bars squeeze their labels, nested padding wastes width. Goal: every admin page reads well at **390 px with no sideways page scroll**, works at **768 px**, and looks **unchanged on desktop (≥1280 px)**.

A teammate redesigned "Stupně připravenosti" (`web/src/app/admin/emram-tab.tsx`) on `origin/main` (commit `ad64a2c`). That version is the base; do not overwrite it.

## Rules that apply (from CLAUDE.md)
- Colours only from tokens in `web/src/app/globals.css` (`canvas`, `surface`, `ink`, `ink-muted`, `line`, `line-strong`, `accent`, `accent-soft`, `ok`, `attention`, `need-1..3`…); building blocks from `web/src/components/ui.tsx` (`Card`, `Button`, `Screen`…). Light theme only.
- Base font 18 px; touch targets ≥ 44 px (`min-h-11`), buttons ≥ 56 px. Meaning never by colour alone. Plain Czech, formal "vy".
- Aggregates only: never add per-person data, never show groups below `MIN_GROUP_SIZE`; keep every "skryto" message.
- No new dependencies, no third-party scripts.
- Code style: Prettier at **120 columns** (`npx prettier --print-width 120`). The repo has no Prettier config, so a bare `npx prettier --write` reformats at 80 columns. Don't use it.
- Tailwind v4 utilities; breakpoints `sm` 640, `md` 768, `lg` 1024, `xl` 1280.

## Step 0: get the stages redesign
From the repo root: `git fetch && git pull --ff-only` on `main`. The pull touches only `emram-tab.tsx`, `stages/page.tsx`, `lib/emram/improve*.ts` and a note, and the uncommitted nav work is in other files, so the fast-forward applies with the dirty tree. If it refuses, stop and ask; never stash or reset someone's work without asking.

## Step 1: mobile top bar that stays reachable
`web/src/app/admin/mobile-menu.tsx` (client component, already exists)
- Bar: `sticky top-0 z-20 bg-canvas` with a bottom hairline (`border-b border-line`), compact vertical padding (`py-2`, keep `px-5 sm:px-8`), so "Nabídka" and "Odhlásit" stay one tap away on long pages. Keep `no-print xl:hidden`.
- Menu panel: opens as an overlay under the bar (wrapper `relative`; panel `absolute inset-x-0 top-full` with the existing card styling, `max-h-[calc(100dvh-5rem)] overflow-y-auto shadow-lg`), not pushing the page down. Keep closing on Escape and on link click; also close on a tap outside (pointerdown listener on `document` while open, ignoring clicks inside the wrapper).
- `emram-tab.tsx` `Part` sections use `scroll-mt-6`: change to `scroll-mt-24 xl:scroll-mt-6`, so the sticky bar doesn't cover a heading after a jump link.

## Step 2: wide tables become cards below `lg` (1024 px)
Pattern: keep the existing table, wrapped in `hidden lg:block`; add a `lg:hidden` list of cards (one column on phones, two from `sm`) with the same numbers. `display:none` keeps screen readers from reading it twice. Add one shared helper to `web/src/app/admin/parts.tsx`:

```tsx
/** Phone twin of a table row: title, optional subtitle, label/value rows. */
export function DataCard({ title, subtitle, rows, children }: {
  title: ReactNode; subtitle?: ReactNode;
  rows: { label: ReactNode; value: ReactNode; className?: string }[];
  children?: ReactNode;
})
```
It renders a `<li>` with a `rounded-3xl border border-line bg-surface px-5 py-4` card: an `h3`-weight title (`text-lg font-semibold`), a subtitle in `text-base text-ink-muted`, then a `dl` of rows (`flex justify-between gap-4 py-1.5`, value `tabular-nums font-semibold`, optional `className` on the value for the tint), then `children`. Lists use `<ul className="mt-6 grid items-start gap-3 sm:grid-cols-2 lg:hidden">`. (Planned as `md`; changed during implementation: the tables need ~830 px, so at 768 px they were still clipped.)

Apply to:
1. **`WorkplaceTable`** (`parts.tsx`, used on the ended-round page): one card per workplace with answers. Title = name, subtitle = "N lidí", rows = the five `AREAS` (`nameCs` → `"x %"` or "–"). Put the existing `tint(pct)` class on the value as a rounded chip (`rounded-lg px-2`), so the "deeper = more need" cue stays; the number carries the meaning. Suppressed workplace: title + subtitle "Méně než {MIN_GROUP_SIZE} odpovědí, skryto", no rows. Keep the "Bez odpovědí: …" line and the "Žádné odpovědi." empty state.
2. **`TrendTable`** (`web/src/app/admin/page.tsx`, inside "Zobrazit čísla v tabulce"): one card per ended round, title = round name, subtitle = `formatPeriod(...)` · "N lidí", rows = five areas. Suppressed: "Méně než {MIN_GROUP_SIZE} dokončených, skryto".
3. **`WorkplaceStages`** (`emram-tab.tsx`, after the pull): one card per workplace with status "ok", in the same order as the table. Title = name, subtitle = "Stupeň {stage} · {STAGES[stage].nameCs} (odhad)", rows = "Základní a výš*" and "Středně pokročilá a výš*", then children = "Co chybí k dalšímu stupni" as a small heading plus `<GapList gaps={r.gaps.slice(0, 2)} className="text-sm" />`, or "Nejvyšší stupeň". Suppressed rows: "Méně než … odpovědí, skryto". The `*` footnote paragraph stays below both versions. `emram-tab.tsx` may import `DataCard` from `./parts`.

## Step 3: smaller per-page fixes (phone first, `sm:` restores today's desktop layout)
- `web/src/app/admin/followup-parts.tsx` → `ShareRow`: below `sm`, label on its own line and the bar + percentage under it (`grid grid-cols-[1fr_auto] gap-x-4 gap-y-1`, label `col-span-2`); from `sm` up keep the current `grid-cols-[minmax(8rem,12rem)_1fr_auto]`.
- `emram-tab.tsx` → "Obsah stránky" jump links: on phones a 2-column grid of full-width links (`grid grid-cols-2 gap-2 sm:flex sm:flex-wrap`, links `justify-center sm:justify-start`). Today 6 pills wrap into ragged rows.
- `web/src/app/admin/questionnaire/simulator.tsx` → dashed preview frame: `px-4 py-6 sm:px-8 sm:py-10` (today `px-5 py-10`).
- `web/src/app/admin/focus-parts.tsx` → `FocusCard` and `PrerequisitesCard`: `px-5 sm:px-6`, `py-5 sm:py-6`.
- `web/src/app/admin/rounds/[id]/page.tsx`: check that a long round name wraps next to "Upravit" and that the `ConfirmAction` buttons are full width on phones (they should be already, via `sm:w-auto`). Fix only if broken.
- Overview (`page.tsx`), new/edit round (`rounds/new`, `rounds/[id]/edit`, `forms.tsx`), login: already responsive. Check only.

## Docs (CLAUDE.md documentation system)
- File names: `YYYY-MM-DD-HHMM-<author>-<slug>.md`, timestamp from `date +%Y-%m-%d-%H%M`, author `honza`.
- Note in `docs/notes/…-admin-mobile.md` (Type: decision): cards instead of sideways-scrolling tables below 768 px, sticky top bar with overlay menu; why (phones, no sideways scroll, the table stays for wider screens).
- Progress entry in `docs/progress/…-admin-mobile.md` using the progress template.

## Verification
1. From `web/`: `npx tsc --noEmit`, `npx eslint src/app/admin`, `npx prettier --print-width 120 --check <touched files>`, `npm test`.
2. Screenshots with Playwright. The project has no Playwright dependency; install it in a scratch folder outside the repo (`npm i --no-save playwright`) and launch the cached browser: `chromium.launch({ executablePath: <~/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell> })`. Use the dev server on port 3000 if one runs (`ss -ltn | grep 3000`), else start `npx next dev -p 3123` in `web/`. Admin login: password `digitalready` (dev fallback) on `/admin`. After each `goto`, wait for `networkidle` plus ~1 s (pages stream through Suspense).
3. At **390, 768 and 1366 px** capture: overview (click "Zobrazit čísla v tabulce"), an ended round, a running round, `/admin/rounds/new`, `/admin/stages` (also after clicking a jump link), `/admin/questionnaire` (run the simulator to its summary). Pick round ids from links `a[href^="/admin/rounds/"]`.
4. On every page and width assert `document.documentElement.scrollWidth <= window.innerWidth`. At 390 px: the bar stays on top while scrolling, the menu opens over the page and scrolls on its own, and a link or an outside tap closes it. At 1366 px the pages should look the same as before.
5. Don't commit, push or deploy unless the user asks (CLAUDE.md has the deploy rules if they do).

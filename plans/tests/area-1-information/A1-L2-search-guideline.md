> **Superseded 2026-11-28.** The test is now a one-filter task (Typ: Vše + two options, one try). See `docs/notes/2026-11-28-1949-filip-a1-l2-simple-filter.md` and `plans/round-tests/05-tests.md`. The spec below is the original search + Stav + Typ + Řadit version, kept as history.

# A1-L2-search-guideline — Find the valid version of a guideline

| Field | Value |
|---|---|
| ID / folder | `A1-L2-search-guideline` → `web/src/assessment/tests/a1-l2-search-guideline/` |
| Area · level | 1 Information · L2 Intermediate |
| Competences | primary `1.1` (CS1.1.06 select tools by need, CS1.1.08 translate needs into queries and filter; LO1.1.11, LO1.1.12); secondary `1.2` (CS1.2.06 basic reliability check) |
| K/S/A · AI label | skill · implicit |
| Time limit · pass time | 30 s · 20 s |
| Completion | auto (when the user opens a document) |
| Variants | 3 |
| Kit components | `Screen`, `BrowserWindow`, `TextInput`, `Highlight`, `SuccessFlash` |
| Effort | M |

## Why this test
Hospitals keep many versions of the same standard operating procedure (SOP): valid, archived, drafts. Working from an outdated version is a real safety risk. This tests searching *and* filtering for validity, not just typing a word.

## Screen
`Screen` + `BrowserWindow` (fills the screen, one tab „Intranet – Dokumenty“, url `https://intranet.fnbrno.cz/dokumenty`). Page content:

```
 Intranet FN Brno – Dokumenty
 [🔍 Hledat dokument…            ]
 Typ:  (Vše) (Standard) (Formulář) (Prezentace)        ← chip buttons, one active
 Stav: (Vše) (Platný) (Archiv) (Koncept)
 Řadit: (Relevance) (Nejnovější)
 ───────────────────────────────────────────────────────────────
 Napište alespoň 3 znaky.            ← until the query has ≥ 3 chars
 ── or result rows: ──
 📄 Hygiena rukou – standard SOP-07, verze 4   Standard · [Platný] · 03/2026 · Oddělení hygieny   [Otevřít]
```
State badges: text + icon (✔ Platný, 🗄 Archiv, ✎ Koncept), not colour only.

## Instruction and help text (Czech)
- `instruction`: per variant, e.g. „Najděte platnou verzi standardu ‚Hygiena rukou‘ a otevřete ji.“
- `help`: „Napište do hledání ‚{keyword}‘, pak nahoře klikněte na Stav: Platný a Typ: Standard. Otevřete, co zůstane.“ *(Type '…' into search, then click Status: Valid and Type: Standard. Open what remains.)*

## Types (`score.ts`)
```ts
export type DocType = "standard" | "form" | "presentation";
export type DocState = "valid" | "archive" | "draft";
export type DocRole = "correct" | "draft" | "archived" | "related" | "other";
export interface Doc { id: string; title: string; type: DocType; state: DocState; date: string; author: string; role: DocRole; relevance: number }
export interface VariantData { instruction: string; keyword: string; docs: Doc[] }
export interface State {
  query: string;
  typeFilter: DocType | "all";
  stateFilter: DocState | "all";
  sort: "relevance" | "newest";
  queries: string[];          // distinct queries committed (on blur/Enter or debounce 600 ms)
  filtersUsed: string[];      // e.g. ["state:valid", "type:standard"]
  opened: string | null;
}
export const initialState = (): State => ({ query: "", typeFilter: "all", stateFilter: "all", sort: "relevance", queries: [], filtersUsed: [], opened: null });
```

## Variant data (`variants.ts`)
Each variant has 8 docs with the same role structure: 1 correct, 2 archived versions, 1 draft, 2 related (presentation, form), 2 other (similar-topic standard, unrelated). `relevance` defines the default order: correct gets relevance rank 4 (never top 2).

Variant 0 (`keyword: "hygiena"`):
| id | title | type | state | date | role | relevance |
|---|---|---|---|---|---|---|
| d1 | Hygiena rukou – standard SOP-07, verze 3 | standard | archive | 05/2024 | archived | 1 |
| d2 | Hygiena rukou – školení pro nové zaměstnance | presentation | valid | 01/2026 | related | 2 |
| d3 | Hygiena rukou – standard SOP-07, verze 5 (návrh) | standard | draft | 10/2026 | draft | 3 |
| d4 | Hygiena rukou – standard SOP-07, verze 4 | standard | valid | 03/2026 | correct | 4 |
| d5 | Kontrola hygieny rukou – formulář auditu | form | valid | 06/2025 | related | 5 |
| d6 | Hygiena prostředí – úklid pokojů | standard | valid | 02/2026 | other | 6 |
| d7 | Hygiena rukou – standard SOP-07, verze 2 | standard | archive | 2021 | archived | 7 |
| d8 | Hygienické minimum v kuchyňkách | presentation | archive | 2023 | other | 8 |

Variant 1 (`keyword: "pád"`, instruction „Najděte platnou verzi standardu ‚Prevence pádů pacientů‘ a otevřete ji.“):
| id | title | type | state | date | role | relevance |
|---|---|---|---|---|---|---|
| d1 | Prevence pádů – plakát pro pokoje | presentation | valid | 02/2026 | related | 1 |
| d2 | Prevence pádů pacientů – standard SOP-12, verze 1 | standard | archive | 2022 | archived | 2 |
| d3 | Pádová hlášení – archiv 2022 | form | archive | 2022 | other | 3 |
| d4 | Prevence pádů pacientů – standard SOP-12, verze 2 | standard | valid | 04/2026 | correct | 4 |
| d5 | Prevence pádů pacientů – standard SOP-12, verze 3 (návrh) | standard | draft | 11/2026 | draft | 5 |
| d6 | Hodnocení rizika pádu – formulář | form | valid | 01/2026 | related | 6 |
| d7 | Prevence pádů pacientů – standard SOP-12, verze 0 | standard | archive | 2019 | archived | 7 |
| d8 | Prevence pádů v domácí péči – leták pro rodiny | presentation | valid | 2025 | other | 8 |

Variant 2 (`keyword: "transfuz"`, instruction „Najděte platnou verzi standardu ‚Podávání transfuze‘ a otevřete ji.“):
| id | title | type | state | date | role | relevance |
|---|---|---|---|---|---|---|
| d1 | Podávání transfuze – standard SOP-21, verze 7 (návrh) | standard | draft | 11/2026 | draft | 1 |
| d2 | Transfuze – školení sester | presentation | valid | 03/2026 | related | 2 |
| d3 | Podávání transfuze – standard SOP-21, verze 5 | standard | archive | 2024 | archived | 3 |
| d4 | Podávání transfuze – standard SOP-21, verze 6 | standard | valid | 09/2026 | correct | 4 |
| d5 | Odběr krve před transfuzí – standard | standard | valid | 05/2026 | other | 5 |
| d6 | Záznam o podání transfuze – formulář | form | valid | 01/2026 | related | 6 |
| d7 | Podávání transfuze – standard SOP-21, verze 4 | standard | archive | 2021 | archived | 7 |
| d8 | Transfuzní služba – kontakty | presentation | valid | 2025 | other | 8 |

For sorting by „Nejnovější“, store an ISO-like sort key next to each display date (e.g. `"2026-04"`, `"2019-01"` for a bare year).

Every title of a variant must contain the **first 3 letters** of `keyword` after normalisation (so a 3-letter query lists all 8), and the correct, archived and draft docs must contain the full `keyword` (so the help's advice works).

## Component (`Component.tsx`)
1. `normalize = (s) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "")`.
2. Results: if `normalize(query).trim().length < 3` → show „Napište alespoň 3 znaky.“; else `docs.filter(d => normalize(d.title).includes(normalize(query).trim()))`, then type/state filters, then sort (`relevance` asc, or `newest` by a sortable date key you store alongside `date`).
3. Search input (`data-help-id="search"`): `onChange` updates `query`; commit to `queries` (dedupe) on Enter or 600 ms after the last keystroke.
4. Chips: buttons with `aria-pressed`; clicking sets the filter and appends `"type:standard"` etc. to `filtersUsed` (dedupe). Give the "Platný" chip `data-help-id="chip-valid"` and "Standard" chip `data-help-id="chip-standard"`.
5. Each row: title is a button (`onClick` → open), plus „Otevřít“ button. Open → `opened = id`, show a 400 ms document preview overlay („📄 {title}“), `complete()`.
6. `disabled` blocks typing and clicks.

## Help (when `helpActive`)
- `<Highlight active label="1. Hledat">` around the search input.
- `<Highlight active label="2. Platný">` around the Stav: Platný chip and `<Highlight active label="3. Standard">` around Typ: Standard.
- Do not type or filter for the user.

## Scoring (`score.ts`)
```ts
const VALUE: Record<DocRole, number> = { correct: 1, draft: 0.3, archived: 0.3, related: 0.2, other: 0 };
export function score(s: State, v: VariantData): TestReport {
  const doc = v.docs.find(d => d.id === s.opened);
  return {
    score: doc ? VALUE[doc.role] : 0,
    details: { opened: s.opened, openedRole: doc?.role ?? null, queryCount: s.queries.length, filtersUsed: s.filtersUsed, sortUsed: s.sort !== "relevance" },
  };
}
```

## Unit tests (`score.test.ts`)
| opened (variant 0) | expected |
|---|---|
| d4 | 1 |
| d3 | 0.3 |
| d1 | 0.3 |
| d2 | 0.2 |
| d6 | 0 |
| null | 0 |
Plus tests of the filter function (export it as `filterDocs(v, state)` from `score.ts` so it is testable), variant 0:
- query "hyg", filters all → all 8 docs;
- query "HYG" → all 8 (case-insensitive);
- query "hygiena" → d1, d2, d3, d4, d6, d7 (d5 "hygieny" and d8 "hygienické" do not contain "hygiena");
- query "hyg", state valid, type standard → `["d4", "d6"]`;
- query "hy" → `[]` (fewer than 3 characters).

## Definition (`definition.ts`)
```ts
export const definition: TestDefinition = {
  id: "A1-L2-search-guideline", area: 1, level: 2,
  competences: [{ id: "1.1", refs: ["CS1.1.06", "CS1.1.08", "LO1.1.11", "LO1.1.12"] }, { id: "1.2", refs: ["CS1.2.06"] }],
  ksa: ["skill"], aiLabel: "implicit",
  title: "Find the valid version of a guideline",
  instruction: (v) => VARIANTS[v].instruction,
  help: (v) => `Napište do hledání ‚${VARIANTS[v].keyword}‘, pak nahoře klikněte na Stav: Platný a Typ: Standard. Otevřete, co zůstane.`,
  timeLimitMs: 30_000, completion: "auto", variantCount: 3, component: Component,
};
```

## Edge cases
- Clearing the query hides results again (consistent rule).
- Opening is final; no back navigation.

## Acceptance checklist
- [ ] No results before 3 characters; matching ignores case and diacritics.
- [ ] Query "hyg" + Platný + Standard leaves exactly d4 and d6 (variant 0).
- [ ] Correct document is never in the top 2 in relevance order.
- [ ] Help highlights the three controls in order; with help, opening the correct doc → `ok`.

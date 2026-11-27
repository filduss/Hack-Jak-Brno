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
| Kit components | `Screen`, `BrowserWindow` (intranet page), `Select`/filter chips |
| Effort | M |

## Why this test
Hospitals keep many versions of the same standard operating procedure (SOP): valid, archived, drafts. Working from an outdated version is a real safety risk. This tests searching *and* filtering for validity, not just typing a word.

## Scenario and screen
A browser window with the intranet page "Intranet FN Brno – Dokumenty". Search field (empty), filter chips "Typ: Vše / Standard / Formulář / Prezentace" and "Stav: Vše / Platný / Archiv / Koncept", sort "Nejnovější / Název". **No results are shown until the user has typed ≥ 3 characters** (forces using search).

Results (for variant 0, query containing "hyg"): 8 rows, each with title, type, state badge, date, author:
1. `Hygiena rukou – standard SOP-07, verze 4` · Standard · **Platný** · 03/2026 ← correct
2. `Hygiena rukou – standard SOP-07, verze 3` · Standard · Archiv · 05/2024
3. `Hygiena rukou – standard SOP-07, verze 5 (návrh)` · Standard · Koncept · 10/2026
4. `Hygiena rukou – školení pro nové zaměstnance` · Prezentace · Platný · 01/2026
5. `Hygiena prostředí – úklid pokojů` · Standard · Platný · 02/2026
6. `Kontrola hygieny rukou – formulář auditu` · Formulář · Platný · 06/2025
7. `Hygiena rukou – standard SOP-07, verze 2` · Standard · Archiv · 2021
8. `Hygienické minimum v kuchyňkách` · Prezentace · Archiv · 2023

Results are shown in "relevance" order where the correct one is **not** in the top 2 unless the user sorts or filters.

## Instruction (Czech)
> „Najděte platnou verzi standardu ‚Hygiena rukou‘ a otevřete ji.“ *(Find the valid version of the 'Hand hygiene' standard and open it.)*

## Interaction
- Type into the search field (matching is case-insensitive and diacritics-insensitive: "hygiena" = "hygiéna").
- Click filter chips / sort; results update instantly.
- Open a result by clicking its title (or Enter when focused). Opening ends the test.

## Variants
| Variant | Topic | Correct document |
|---|---|---|
| 0 | Hygiena rukou | SOP-07 verze 4, Platný |
| 1 | Prevence pádů pacientů | SOP-12 verze 2, Platný (decoys: verze 1 Archiv, verze 3 Koncept, poster, audit form, "Prevence proleženin") |
| 2 | Podávání transfuze | SOP-21 verze 6, Platný (decoys analogous) |

Each variant has the same structure of 8 results (1 correct, 2 older archived versions, 1 draft, 1 presentation, 1 similar topic, 1 form, 1 unrelated).

## Scoring (`score.ts`)
State: `{ queries: string[], filtersUsed: string[], sortUsed: boolean, opened: ResultId | null }`.

| Opened | score |
|---|---|
| correct (valid current version) | 1.0 |
| draft of the same standard | 0.3 |
| archived version of the same standard | 0.3 |
| presentation / form about the same topic | 0.2 |
| anything else | 0 |
| nothing | 0 |

`details`: `{ opened, queryCount, filtersUsed, sortUsed }` (filters are not scored, only logged: interesting for the manager view and for feedback).

## Edge cases
- User types the full title: fine, still has to choose among versions.
- User clears the query after filtering: results disappear again (consistent rule).

## Acceptance checklist
- [ ] No results before 3 typed characters; diacritics-insensitive matching works.
- [ ] With query "hyg", filters "Stav: Platný" + "Typ: Standard" leave exactly two results: the correct document and "Hygiena prostředí" (the similar-topic decoy).
- [ ] Opening any result completes the test; scores match the table.
- [ ] `score.test.ts` covers each row.

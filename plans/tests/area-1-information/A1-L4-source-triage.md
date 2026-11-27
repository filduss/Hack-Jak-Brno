# A1-L4-source-triage — Rank sources before a decision

| Field | Value |
|---|---|
| ID / folder | `A1-L4-source-triage` → `web/src/assessment/tests/a1-l4-source-triage/` |
| Area · level | 1 Information · L4 Highly advanced |
| Competences | primary `1.2` (CS1.2.19 "systematically assess… sources… to support complex decision-making", CS1.2.17; LO1.2.29); secondary `1.1` (CS1.1.13) |
| K/S/A · AI label | skill · **explicit** (one source is an unsourced AI chatbot answer) |
| Time limit · pass time | 30 s · **25 s** (five short cards to read) |
| Completion | button ("Hotovo") |
| Variants | 3 |
| Kit components | `Screen`, `BrowserWindow` (search-results look), `DndProvider` sortable list |
| Effort | M |

## Why this test
At the highest level, people prepare information that others act on (a ward procedure, a briefing for management). The skill is weighing sources: official and peer-reviewed vs. marketing, forums and AI answers without references.

## Scenario and screen
A browser window "Podklady pro poradu" with 5 source cards in a vertical sortable list. Each card: source type icon, title, publisher/URL (invented), date, 1-line snippet.

Variant 0 topic: "Should the ward switch to a new type of hand disinfectant?"
| Card | Description | Tier |
|---|---|---|
| A | National public-health authority guideline on hand disinfection, 2025 | 1 |
| B | Systematic review in a peer-reviewed journal, 2024 | 1 |
| C | Manufacturer's product brochure: "kills 99.99 %…", 2026 | 2 |
| D | AI chatbot answer, confident tone, **no sources cited** | 3 |
| E | Discussion forum post by a nurse, 2019 | 3 |

Initial order is fixed by tier pattern **3, 2, 3, 1, 1** (variant 0: D, C, E, A, B), which scores 1/8 if left untouched. Cards within the same tier are placed per variant so the AI card is not always first.

## Instruction (Czech)
> „Připravujete podklady pro rozhodnutí vedení. Seřaďte zdroje od nejspolehlivějšího po nejméně spolehlivý.“ *(You are preparing material for a management decision. Order the sources from most to least reliable.)*

## Interaction
- Drag cards to reorder (dnd-kit sortable).
- Alternative: each card has ▲ / ▼ buttons; keyboard sortable via dnd-kit keyboard sensor.
- „Hotovo“ completes.

## Variants
| Variant | Topic | Same tier structure (2 / 1 / 2) |
|---|---|---|
| 0 | new hand disinfectant | as above |
| 1 | new pressure-ulcer mattress | guideline of a professional society, clinical study; vendor webinar; AI answer without sources, social-media post |
| 2 | night-shift scheduling software | independent public evaluation report, academic study; vendor case study; AI answer without sources, anonymous review site |

## Scoring (`score.ts`)
State: `{ order: CardId[] }`.
Only pairs from **different tiers** are keyed (within a tier any order is fine). With tiers 2/1/2 there are 2·1 + 2·2 + 1·2 = **8 keyed pairs**.
`score = correctlyOrderedKeyedPairs / 8`.
`criticalError = order[0]` is the AI-without-sources card (trusting an unsourced AI answer most is the specific failure DigComp warns about).

| Behaviour | score |
|---|---|
| tier 1, tier 2, tier 3 | 1.0 |
| brochure above one tier-1 source | 7/8 = 0.875 |
| brochure on top | 6/8 = 0.75 → ok |
| untouched initial order (tier 3 on top) | low → fail |

`details`: `{ order, keyedPairsCorrect, aiCardPosition }`.

## Edge cases
- If the user never reorders and presses Hotovo, the initial order is scored (0.125 → fail).
- If the initial order happens to put the AI card first (variants where tier-3 position 1 is the AI card), untouched also triggers `criticalError`; that is intended.

## Acceptance checklist
- [ ] Initial order follows the 3-2-3-1-1 tier pattern and scores 0.125.
- [ ] Reordering works by drag, buttons and keyboard.
- [ ] AI card on top → `criticalError` → fail in the sandbox.
- [ ] `score.test.ts` covers perfect, one swap across tiers, untouched, AI-on-top.
- [ ] All publishers and URLs are invented (no real company names).

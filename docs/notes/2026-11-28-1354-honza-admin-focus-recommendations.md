# Round evaluation: "Na co se zaměřit", DigComp-grounded priorities for management
**Who:** Honza · **When:** 2026-11-28 13:54 · **Type:** decision

**Context:** Management (who pays) saw only percentages per area and per workplace. They had to work out for themselves what to do and in which order. They asked for concrete points, grounded in the DigComp 3.0 framework.

**Options:**
- Generic text per area: cheap, but it ignores the data.
- An LLM writing the advice: flexible, but not explainable, and it would profile staff (AI Act, CLAUDE.md). Rejected.
- **A plain rule over the aggregates we already show, plus fixed, cited DigComp content (chosen).**

**Outcome:** `web/src/lib/focus.ts` (pure, 9 tests) and `web/src/app/admin/focus-parts.tsx`. The section sits at the top of an ended round.
- **Priority:** an area is a "Hlavní priorita" from 40 % needing support and "Doporučeno" from 20 %. Below that it counts as a strength. Ties are ordered safety → information → communication → problems → documents (NIS relevance, the same order as the course recommendations). Thresholds are in `config.ts`.
- **Per area, from the data:**
  - the share needing support;
  - the change against the previous round, shown from 10 points up;
  - the workplaces most affected: those at least 10 points above the hospital (min. 40 %), never suppressed ones;
  - the **basic or intermediate situation most often not yet solved**, counted over the whole round and only for tasks at least 5 people met. Basic and intermediate only, because failing a harder task is expected in an adaptive test.
- **Per area, the DigComp target:** 3 competence statements, each cited by ID (CS…) and translated from the PDF and checked against its wording.
- **Actions:** 3 concrete steps for a hospital NIS rollout, plus the matching course.
- **Target level:** Intermediate, quoted from Table 3, because everyday NIS work means handling well-defined tasks on your own.
- **Prerequisites card** (DigComp §2.4.2): shown when someone did not pass Level 0, with a 1:1 introduction before NIS training.
- **Strengths:** advanced staff can guide others (Table 3), with a link to the IT mentors.
- **Many priorities at once:** when several areas are high, the summary says where to start, and only the first 3 cards are open.

**Privacy:** groups only. Task counts are for the whole round (never per workplace) and hidden below `MIN_GROUP_SIZE`. Nothing is assigned to anyone automatically (GDPR Art. 22), and the footnote on the page says so.

**Demo data:** the seed (`DEMO_PROFILES`) gave every area the same level shares, so all areas tied. Now `AREA_LIFT` in `web/src/lib/emram/demo-data.ts` lifts each area above the workplace's base shares (Bezpečnost 0, Řešení problémů 8, Práce s informacemi 20, Tvorba dokumentů 30, Komunikace 80 points). In Podzim 2026 that gives 62 / 54 / 41 / 34 / 18 % needing support. Lifting only moves people up and Bezpečnost keeps the base shares, so every EMRAM stage stays exactly as before. The tests prove the stages and the ranking.

**Pitch angle:** "Management doesn't get a dashboard to interpret. They get a ranked to-do list, each step traceable to the EU's DigComp 3.0."

# Readiness stages page: says it is a guess, shows how to go up, cites DigComp 3.0
**Who:** honza · **When:** 2026-11-28 14:12 · **Area:** frontend

**Done:** `/admin/stages` (`web/src/app/admin/emram-tab.tsx`) was reorganised:
- The page title is now "Stupně připravenosti (odhad EMRAM)". One short amber line at the top says "Kvalifikovaný odhad, ne přesné měření": it comes from a short test, the stage limits are our proposal based on EMRAM (not a HIMSS assessment), and it is for planning support only. The stage number carries an "odhad" badge, and the table column says "Stupeň (odhad)". A first version listed five reasons in a box; Honza found that too much, so it is down to one line.
- Links at the top jump to each section: Výsledek · Jak postoupit výš · Pracoviště · Jak zpřesnit odhad · Jak se počítá · Zdroje.
- **Jak se dostat na stupeň N** lists the steps once for the target level (prerequisites from DigComp §2.4.2, a voluntary course, IT mentors), and each source is cited. One card follows per area that holds the hospital back, biggest gap first: today % vs target %, 2–3 DigComp 3.0 competence statements with their CS codes ("what people should manage"), and a link to the area's course.
- **Jak zpřesnit odhad**: invite everyone, not only the confident; at least 5 answers per workplace; repeat each quarter; check the result with people on the ward (DigComp Annex 2, A2.2 step 6).
- **Zdroje**: the full DigComp 3.0 citation with its DOI and CC BY 4.0 licence, and EMRAM marked as inspiration only.
- The content lives in `web/src/lib/emram/improve.ts`, tested in `improve.test.ts`. Typecheck, lint and all 298 tests pass. Checked by screenshot at 1280 and 390 px: no horizontal scroll.

**Why this way:** management must not read the stage as a measurement (GDPR Art. 22, purpose limitation). A number without a next step does not help plan support. Each suggestion cites DigComp, which gives the pitch evidence.
**Blockers / risks:** the Czech skill texts paraphrase competence statements; the CS code points to the exact English wording. The steps are suggestions only and assign nothing.
**Next:** ask the assessment-designer to review the skill picks per area; per-workplace plans could reuse `plansByArea` if wanted.
**Pitch angle:** "We tell management honestly that this is an educated guess, then show exactly what to practise next, line by line against the EU's DigComp 3.0."

# EMRAM-inspired readiness stages (0–7) per ended round
**Who:** honza · **When:** 2026-11-28 08:36 · **Type:** decision

**Context:** The brief says "Inspirací může být model EMRAM" and wants management to see which workplaces need more support. Plan: `plans/admin-emram.md`. The plan predates survey rounds, so it was adapted (see Consequences).

**Options:**
- EMRAM-style stages 0–7 (chosen): one number per workplace plus a concrete next goal; a recognisable frame for the jury.
- Plain heat map only (what the round page already has): no "what is missing", no frame.
- A single hospital score: hides which workplace and which area needs help.

**Outcome:** a new admin tab "Stupně připravenosti" (`/admin/stages`, newest ended round by default, `?round=` picks an older ended one). Rule, all in `web/src/lib/emram/stages.ts`:
- Input per person is the latest finished attempt as five DigComp area levels. `reached(area, L)` is the % of measured people at level L or higher. An area with fewer than 5 measured people is "unknown" and blocks every criterion on it.
- A stage needs its criterion in **all five areas** and **all lower stages**. 1: ≥ 50 % Základní+; 2: ≥ 75 %; 3: ≥ 90 %; 4: ≥ 25 % Středně pokročilá+; 5: ≥ 50 %; 6: ≥ 75 %; 7: ≥ 90 % Středně pokročilá+ and ≥ 20 % Pokročilá.
- Why: breadth before depth (everybody has the basics, then the group deepens, then it has people who can help others; fits ADKAR knowledge/ability and PMI change readiness and DigComp's Basic-first idea). **The weakest area decides**, like EMRAM's "all capabilities", so it also says which area to support. Stage 7 uses Advanced as "champions who can help colleagues", which a NIS rollout needs.
- **Hospital total is pooled from visible workplaces only.** Pooling hidden (< 5) groups would let someone subtract the visible rows and recover the hidden group's percentages.
- **No respondent counts anywhere on the tab**, only percentages, stages and the number of hidden workplaces.
- **Thresholds are a proposal**, not a fact about hospitals. Open: does FN Brno have its own targets (plan O1)?
- **Wording:** "inspirováno modelem EMRAM", "nejde o oficiální hodnocení HIMSS". EMRAM is a HIMSS trademark; never "EMRAM stage 3". Stages describe a workplace and trigger nothing (GDPR Art. 22). Plain rule, no LLM (AI Act Annex III point 4). Uses only task results, never timing (AI Act 5(1)(f)).

**Consequences:**
- **Adapted to rounds (decided with Honza):** only ended rounds can be shown, so a running round never leaks live numbers. Participants are per round, so stages are per round; pooling several rounds would double count returning people. The ended round page links to its stages.
- No schema change, no migration, no new dependency, no chart library (HTML/CSS bars).
- Seed: the newest ended round (Podzim 2026) uses `DEMO_PROFILES` (`web/src/lib/emram/demo-data.ts`): one workplace on each of stages 0–6, RAD hidden, hospital stage 2, INT weakest in Bezpečnost. Older rounds use the same profiles shifted down 10 / 20 points so the trend charts still improve. The old random seed could only produce below_basic and intermediate; a test proves the demo shows the intended stages.
- `/privacy` got one sentence.
- Cut (scope): stage per area (noise; "weakest area decides" plus the gap list already says which area); coverage criterion (needs headcount from the hospital, plan O3); readiness pulse as a criterion (not built, must stay optional and explicit); editable thresholds in the UI (a policy decision); CSV/PDF export and per-person drill-down (forbidden or risky); trend per workplace (a week-to-week change in a group of 5–6 traces to one new respondent); hospital-wide monthly trend (plan section 12 stretch, not done).
- Open: when the adaptive engine is wired to the DB, `Answer.level` must stay `basic | intermediate | advanced` or `scoreAreas` must map it (plan O4). Re-run `npm test`.
- Sources: HIMSS EMRAM (stages 0–7, cumulative), Prosci ADKAR, PMI change readiness, JA HEROES (workforce planning).

**Pitch angle:** "EMRAM measures what a hospital has installed; we measure whether the people are ready to use it. Same ladder, applied to people, aggregated, never about individuals."

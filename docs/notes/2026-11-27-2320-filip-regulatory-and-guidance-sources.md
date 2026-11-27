# Regulatory barriers and the guidance sources we build on
**Who:** filip · **When:** 2026-11-27 23:20 · **Type:** research

**Context:** Our mentor asked us to be compliant with GDPR, EU regulation and other legislation, and named WHO plus a list of frameworks FN Brno itself works with. We are still shaping the idea, so this lists what must shape the design *now*, before it gets expensive to change. Not legal advice; Filip's in-depth review follows.

## A. Hard barriers (law) — design for these now

| # | Rule | Why it binds us | What it means for the design |
|---|---|---|---|
| 1 | **GDPR** (2016/679) + CZ zákon 110/2019 Sb. | Access codes are pseudonymous → personal data (Recital 26) | Rules already in `CLAUDE.md`. Add: everything must work if the code is the *only* key. |
| 2 | **GDPR Art. 88 + Czech Labour Code (zákoník práce) § 316** | Data about employees, collected by the employer | Collect only what relates directly to work. Participation must be **voluntary** and refusing must have no consequence. Attitude questions ("postoj ke změně") stay optional and are only shown in aggregate. |
| 3 | **GDPR Art. 35 DPIA** | Systematic evaluation of employees is on the ÚOOÚ list of processing that needs a DPIA (verify the current list) | FN Brno has to do a DPIA before real use. We can make that easy: keep a one-page data map (field → purpose → retention) in `/privacy`. Pitch: "DPIA-ready". |
| 4 | **GDPR Art. 22** — no decision based solely on automated processing | The tool recommends; it must not decide | Results never trigger anything automatically (no mandatory training assignment, no access limits, no HR flag). Recommendations are suggestions the employee owns. |
| 5 | **EU AI Act** (2024/1689) | | |
| 5a | Art. 5(1)(f) — **emotion recognition at the workplace is prohibited** (since 2. 2. 2025) | Readiness / "attitude to change" is close to this line | Never infer feelings, stress or attitude from behaviour (mouse movement, hesitation, timing, typing, camera, voice). Attitude only from what the person explicitly answers. |
| 5b | Annex III point 4 — AI evaluating workers = **high-risk** | | Already in `CLAUDE.md`: scoring is a plain rule, no LLM judging people. |
| 5c | Art. 4 — **AI literacy** duty for deployers (since 2. 2. 2025) | The hospital must train staff who use AI; the new NIS will contain AI | Opportunity, not barrier: an AI-literacy item fits DigComp area 4/5 and the training recommendations. |
| 6 | **Union / employee representatives** (Labour Code §§ 279–280: information and consultation) | A hospital-wide staff assessment is a measure affecting employees | FN Brno informs/consults the unions before rollout. Pitch it as part of the rollout plan. |
| 7 | **Accessibility** — WAD 2016/2102, CZ zákon 99/2019 Sb. → WCAG 2.1 AA | FN Brno is a public body | Already in `CLAUDE.md`. Plus: an accessibility statement is mandatory for a public-sector site. |
| 8 | **Cybersecurity** — NIS2, CZ zákon 264/2025 Sb. o kybernetické bezpečnosti | A faculty hospital is a regulated entity; any new system joins its security scope | Run on hospital/EU infra, hospital login (SSO) possible later, no third-party scripts, dependencies kept minimal. Pitch: "runs on-prem, no cloud dependency". |
| 9 | **EHDS** (Regulation 2025/327) | Does **not** apply: we process no patient health data | Keep it that way: mock NIS tasks use invented patients only. Say so in the pitch if asked. |
| 10 | **ePrivacy Art. 5(3)** — cookies | | Already in `CLAUDE.md` (strictly necessary cookie only, no banner). |

**Demo hosting:** if we deploy the demo (no host chosen yet), pick an EU region (e.g. Frankfurt) even though data is synthetic, so the story stays consistent.

## B. Guidance sources the mentor named — use them as design inputs and pitch evidence

| Source | What it is | How we use it |
|---|---|---|
| **WHO/Europe Regional digital health action plan 2023–2030** | Adopted by all 53 European member states in 2022; one focus area is digital literacy of the health workforce | Our "why": hospitals are asked to build staff digital skills. WHO/Europe's 2023 review of 108 systematic reviews names resistance to change and difficulty understanding the technology as top barriers, which is exactly what we measure. |
| **WHO Ethics and governance of AI for health** (2021) | Six principles: autonomy, safety, transparency, accountability, equity, sustainability | Checklist for any AI idea. Our answer: no AI judges people. |
| **NHS Digital Skills Assessment Tool (DSAT) / "EVALDO"** | NHS England's online digital self-assessment for health and care staff; points people to learning resources; managers get workforce-level data | Closest precedent; we differ by using **practical tasks** instead of self-rating and strict aggregates. (The mentor called it EVALDO; we found no source under that name. Ask her for the link.) |
| **uPerform for Epic** | Role-based training and in-application help for the Epic EHR | Precedent for "training by role" and in-NIS micro-learning. Our recommendations are role-based in the same way. |
| **Prosci ADKAR** | Change model: Awareness, Desire, Knowledge, Ability, Reinforcement | Structure for the readiness pulse: Awareness/Desire = attitude & involvement questions, Knowledge/Ability = tasks, Reinforcement = retake over time. Strong pitch frame. |
| **PMI4HealthCare / PMI M.O.R.E.** | Project Management Institute: change readiness and benefits-focused project success | PMI's change readiness work assesses capacity, commitment, culture. We could not find "PMI4HealthCare" or "M.O.R.E." publicly; ask the mentor for the material. |
| **SPIS (Systém psychosociální intervenční služby)** | National peer support for health workers run under the Czech Ministry of Health; confidential, also present at FN Brno | Model for the **tone**: confidential, collegial, non-judgemental. Possible recommendation: "if the change stresses you, SPIS peers are here". We link to it; we do **not** collect anything about wellbeing. |
| **HIMSS EMRAM** | 0–7 stage model of hospital EMR adoption | Named in the brief. Department "stages" on the dashboard as aggregates, never per person. |
| **Foreign experience** (NHS, Nordics, etc.) | | Evidence bank for `docs/pitch.md`. |
| **JA HEROES** | EU4Health Joint Action on health workforce planning, 53 organisations from 19 countries, ended 2026; the Czech Ministry of Health took part | Skill-mix / workforce-planning framing: our aggregates are input for workforce planning. |
| **DigComp 3.0** | EU digital competence framework | Already our competence model (`docs/reference/digcomp-3.0.md`). |

## Outcome
Section A is now a binding rule set summarised in `CLAUDE.md` ("Regulatory barriers"). Section B is the list of frameworks we align with and cite.

**Consequences / follow-ups:**
- Ask the mentor: name/link for EVALDO, PMI4HealthCare, PMI M.O.R.E.; whether FN Brno has a DPO contact to name in `/privacy`.
- Readiness pulse: map questions to ADKAR, keep them optional, explicit answers only.
- `/privacy`: add a "no automated decisions" sentence and a data map; add an accessibility statement page.
- Add an SPIS link to the results screen (link only).

**Pitch angle:** "Built on WHO/Europe's digital health plan, the EU DigComp framework and Prosci ADKAR. GDPR- and AI-Act-ready by design: no AI judges people, no emotion inference, management sees only groups of 5+."

Sources: [WHO/Europe action plan](https://www.who.int/europe/publications/i/item/EUR-RC72-5), [WHO/Europe barriers study](https://www.who.int/europe/news/item/18-09-2023-digital-health-literacy-key-to-overcoming-barriers-for-health-workers--who-study-says), [NHS DSAT](https://digital-transformation.hee.nhs.uk/digital-academy/programmes/digital-skills-assessment-tool), [PMI Change Readiness](https://www.pmi.org/learning/library/change-readiness-11126), [SPIS – MZd](https://mzd.gov.cz/category/osetrovatelstvi-a-nelekarska-povolani/osetrovatelstvi/system-psychosocialni-intervencni-sluzby-spis/), [JA HEROES – HaDEA](https://hadea.ec.europa.eu/news/how-eu-addressing-its-health-workforce-crisis-eu4health-joint-action-heroes-2026-09-24_en), [AI Act workplace emotion recognition – FPF](https://fpf.org/blog/red-lines-under-eu-ai-act-unpacking-the-prohibition-of-emotion-recognition-in-the-workplace-and-education-institutions/), [AI literacy Q&A – EC](https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers).

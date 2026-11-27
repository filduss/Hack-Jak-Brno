# Assessment design: DigComp 3.0, 5 minutes, Level 0 gate
**Who:** honza · **When:** 2026-11-27 20:35 · **Type:** decision

**Context:** We chose challenge 02 Digital Ready. We need a measurement model that is credible to the jury, fits in 5 minutes, and feeds both the employee profile and an anonymous manager view.

**Options:**
- Own ad-hoc question set: fast, but no credibility and no comparability.
- Full DigComp self-assessment (like DigCompSAT, 80+ items): credible, but far over 5 minutes, and self-report only.
- DigComp 3.0 mapped, task-based, adaptive, sampling a subset of competences per person: credible, short, measures behaviour.

**Outcome:** Third option. 5 areas × 2 adaptive tasks (Intermediate first, then Advanced or Basic). Every task is tagged with competence, level, K/S/A. Employees see area levels; managers see per-competence results only aggregated (min. group 5). A Level 0 gate, shown only on the first attempt, catches people without basic device skills (DigComp §2.4.2 pre-requisites, Austria's "Area 0") and routes them to personal onboarding. Attitude to change, project involvement and NIS readiness come from a separate ~4-item pulse, not from DigComp. Rules are encoded in the `assessment-designer` agent (`.claude/agents/assessment-designer.md`).

**Consequences:** Highly advanced is not measured. Per-person competence detail is statistically weak (2 tasks per area); it becomes useful only aggregated over a department through rotation (matrix sampling). Thresholds (Level 0 timeouts, min. group size) are config values to tune with the owner.

**Pitch angle:** "We don't test people, we find where to send support: an EU-standard framework, five minutes, and nobody's manager sees their individual score."

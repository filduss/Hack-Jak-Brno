# Several workplaces on /workplace
**Who:** Jakub · **When:** 2026-11-28 16:40 · **Type:** decision

**Context:** Some staff work on more than one ward, but `/workplace` allowed only one choice (radio buttons).
**Options:**
- count the person in every ticked workplace (chosen);
- count them only in a "main" workplace (the extra ticks would show up nowhere).
- On the number allowed, Jakub chose no limit over capping it at 3.
**Outcome:**
- Checkboxes on the same choice cards. The heading shows the first ticked ending (list order) and "a další" for more: "Pracuji na interně a další."
- New table `AttemptWorkplace` (attempt × workplace). `Attempt.workplaceId` stays as the first ticked workplace in list order: the questionnaire and a mentor volunteer still use one workplace, and attempts from before this change keep working without a backfill.
- In admin, a person counts in each of their workplaces. The hospital-wide EMRAM pool counts each person once.
- `MIN_GROUP_SIZE` still applies per workplace.
**Privacy:**
- The data category is the same (workplace), so no new purpose.
- `/privacy` now says the results count in each ticked workplace, and `CONSENT_VERSION` is now 2026-11-28.3.
- A rare combination of workplaces is never shown: admin only ever groups by a single workplace.
**Consequences:**
- The migration only adds a table (no data loss), so `prisma db push` on deploy is safe.
- The sum of workplace counts can now exceed the number of respondents in the round.

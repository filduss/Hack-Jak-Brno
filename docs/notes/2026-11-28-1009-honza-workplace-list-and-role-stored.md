# New workplace list and the stored position group (role)
**Who:** Honza · **When:** 2026-11-28 10:09 · **Type:** decision

**Context:** The organisers gave the real workplace list (10 items, replacing our placeholders). The intro screen also asked for a profession (4 options: Sestra, Lékař·ka, Administrativa, Jiné) that never left the browser. The team wants three position groups and wants them stored in the database. [2026-11-28-0839 note](2026-11-28-0839-honza-tests-in-real-flow.md) said storing the role needs a decision note first.
**Options:**
- Role on `Participant` (once per session): simple, but a retake by someone else on the same browser session is impossible anyway, and workplace already lives on the attempt, so role next to it keeps both per run.
- Role on `Attempt` (chosen): nullable `String`, set when the person presses "Začít" on the intro. Old attempts stay `null`.
- A separate `/role` page: one more step in the state machine for one tap. Kept it on the existing intro, which already asked it.
- A Prisma enum: SQLite stores it as text anyway; a plain string validated by `src/lib/roles.ts` (`isRole`) is simpler to migrate.
**Outcome:**
- Workplaces (seed): Ambulance · Klinické pracoviště (obecně) · Lůžkové oddělení · Laboratoř / patologie · Urgentní / centrální příjem · Operační sály · Zdravotní pojišťovny / účtování · Radiologie / zobrazovací metody · Transfuzní a tkáňové oddělení · Back-office (ekonomika, personalistika, sklad). The seed removes old placeholders nobody used and keeps (with a warning) any that real attempts still reference.
- Role values: `medical` (Lékařské pozice), `nonmedical` (Nelékařské pozice), `administrative` (Administrativní pozice). The old "Jiné" is gone; the three groups cover everyone.
- Purpose (CLAUDE.md asks for one): (1) word the tasks (the handover task uses a clinical or an office form; clinical for medical and nonmedical), (2) later: aggregate results per position group, so training can be aimed (not built yet). Never per person, never for HR or ranking.
- Privacy: the role plus workplace makes small groups more identifiable (e.g. 1 doctor in "Back-office"). Any future admin view by role must use the same `MIN_GROUP_SIZE` suppression and must not be combined with the workplace table in a way that allows differencing. Admin shows no role data today.
**Consequences:** Migration `attempt_role` adds `Attempt.role`. `/privacy` and CLAUDE.md data-minimisation line updated in the same commit. `submitAssessment` refuses a run whose attempt has no role. The `Role` type changed from nurse/doctor/admin/other to medical/nonmedical/administrative. Existing local databases: run `npm run db:migrate` (or `npm run setup`) and `npm run db:seed`.

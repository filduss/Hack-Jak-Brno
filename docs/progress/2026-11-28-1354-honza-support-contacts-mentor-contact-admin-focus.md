# FN Brno support contacts, mentor contact, "Na co se zaměřit" for management
**Who:** Honza · **When:** 2026-11-28 13:54 · **Area:** frontend / backend

**Done:**
- **Support contacts:** the SPIS screen and the results page show the SPIS anonymous peer line, the FN Brno switchboard ("ask for a SPIS peer") and the FN Brno staff-care page, all from one component. Previously this was a link to the Ministry of Health.
- **Mentor contact:** the IT mentor sign-up takes an optional work e-mail or phone, under the same consent box. It is stored as `MentorVolunteer.contact` (migration `mentor_contact`) and shown to admin as a mailto/tel link. `/privacy` and the consent text are updated, `CONSENT_VERSION` is now `2026-11-28.2`, and the CLAUDE.md privacy rule is updated. Checked end to end through the real form, and the value is stored.
- **Na co se zaměřit:** a new section at the top of an ended round with ranked priorities per area: the data, the DigComp 3.0 target (cited CS IDs), concrete actions and the course. It also shows the prerequisites card and the strengths.
- 316 tests pass; typecheck and lint pass.

**Why this way:**
- `docs/notes/2026-11-28-1330-honza-mentor-contact-and-support-contacts.md`
- `docs/notes/2026-11-28-1354-honza-admin-focus-recommendations.md`

**Blockers / risks:**
- The SPIS number is from a 2022 Ministry page and needs confirming.
- FN Brno's own SPIS peer contact is unknown.
- Demo seed now differs per area (`AREA_LIFT`); production reseeded at deploy.

**Next:** confirm the SPIS line and FN Brno's own peer contact; have a manager read the recommendations.

**Pitch angle:** "From score to action: every recommendation cites DigComp 3.0, and every struggling employee sees a colleague's phone number."

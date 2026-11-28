# Optional mentor contact; FN Brno support contacts instead of the Ministry page
**Who:** Honza · **When:** 2026-11-28 13:30 · **Type:** decision

**Context:** Volunteer IT mentors left only a name. The project team would have to look them up in the staff directory before they could reach them. The SPIS offer linked to a general Ministry of Health page with no phone number and nothing about FN Brno.

**Options:**
- Name only, as before. This stores the least, but every volunteer means extra work to find them.
- **A required contact.** This is the fastest way to reach someone, but it is more data than strictly needed, and some people would rather be found by name.
- **An optional e-mail or phone, under the same consent box as the name (chosen).** This keeps minimisation (Art. 5) and is the volunteer's choice.

**Outcome:**
- `MentorVolunteer.contact` (nullable, max 120 characters).
  - Purpose: so the NIS project team can contact the volunteer about mentoring.
  - Retention: the same as the name, until consent is withdrawn and at the latest until the survey is deleted.
  - The server stores only something that looks like an e-mail or a phone number (`isValidContact`). Free text is dropped, so no other data can slip in through this field.
- The consent text, `/privacy` (the "Co neukládáme" section, the mentor section and the data map) and the admin list are updated. `CONSENT_VERSION` is now `2026-11-28.2`. The admin list shows the contact as a mailto/tel link.
- **Support contacts:** `SUPPORT` in `web/src/lib/config.ts` and one `SupportContacts` component, used both on the SPIS questionnaire step and on the results screen:
  - the SPIS anonymous peer-support line, 530 331 122;
  - the FN Brno switchboard, 532 23 1111, "ask to be put through to a SPIS peer";
  - the FN Brno staff-care page.

  Calling or clicking stores nothing.

**Consequences / open:**
- The SPIS line comes from a Ministry of Health page last updated in 2022 (https://mzd.gov.cz/zapojeni-spis-do-pomoci-obcanum-ukrajinske-narodnosti). It must be confirmed as still valid.
- No public FN Brno page about its SPIS peer team was found. **TODO(FN Brno):** the hospital's own peer contact. Until then, the switchboard is the honest route.
- The FN Brno switchboard number is taken from the footer of fnbrno.cz.

**Pitch angle:** "When someone struggles, we don't just show a score: we show a phone number of a colleague who will listen."

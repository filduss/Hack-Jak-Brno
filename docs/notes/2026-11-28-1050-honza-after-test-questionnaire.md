# Questionnaire after the test: bands, SPIS, IT mentors, unlinked storage
**Who:** honza · **When:** 2026-11-28 10:50 · **Type:** decision

**Context:** We wanted a short, gentle questionnaire right after the tasks. People who struggle should be asked, respectfully, how they see the change and offered SPIS. People who did well should be invited to help colleagues as IT mentors, which means leaving their name. Everyone gets stars and an optional comment. Two of these needs clash with our own rules in CLAUDE.md: no names, no free text.

**Options:**
- *Where:* before the results (everyone meets it; every screen can be skipped) **or** after them (more natural, but most people would skip it). → before.
- *Mentor sign-up:* store the name unlinked **or** only show the NIS team's contact. → store it unlinked. The person types it on purpose, and a list is what makes the mentor group real.
- *Free text and stars:* an unlinked feedback row **or** stars only. → an unlinked row.
- *Bands:* two (everyone gets a branch) **or** three. → three. Asking an average performer to mentor others, or whether they fear change, felt off.

**Outcome:**
- **Bands** are a plain rule in `web/src/assessment/followup.ts` (thresholds in `assessment/config.ts`):
  - *support* means at least half of the measured areas are Začínáte or Základní;
  - *share* means every area is Středně pokročilá or higher and at least 2 are Pokročilá or higher;
  - everyone else is *middle* and gets only the stars and comment.
  - The server recomputes the band from the stored answers. It is never shown and decides nothing (GDPR Art. 22). It only picks the questions.
- **How they see the change** is a single-choice question with an explicit answer ("Těším se / Jsem v klidu / Mám trochu obavy / Mám velké obavy / Zatím nevím") and a "Nechci odpovídat" option.
  - Nothing is inferred from behaviour, so AI Act Art. 5(1)(f) is not touched.
  - It is ADKAR *Desire*. Mentoring is *Reinforcement*.
- **SPIS:** a "yes" only shows a link. That answer is **not stored**. It is health-adjacent (risk under GDPR Art. 9) and we don't need it. The tone follows SPIS: confidential, collegial, "nikdo se nedozví, že jste se ozvali".
- **Storage:** both new tables (`Feedback`, `MentorVolunteer`) hold only the round and the answers. Neither has a participant, attempt, workplace (for feedback) or timestamp. Ids are uuids, because a cuid embeds the time. `Attempt.followupDone` is the one flag on the attempt, and it is used for routing only.
- **Admin:** both appear only after the round ends.
  - Feedback is hidden below `MIN_GROUP_SIZE` responses, and so are the star breakdown and the change answers taken separately.
  - Comments are listed in random id order.
  - The mentor list is not suppressed, because people chose to be named.
- **Voluntary** (GDPR Art. 88, ZP § 316): every screen has a quiet way past. Leaving halfway stores nothing, because answers are sent once at the end.

**Consequences:**
- Residual risk: a comment can still identify someone. Mitigations are the hint under the box, the ≥5 rule and visibility only after the round ends. Filip's review should check this.
- Per-workplace feedback is impossible by design. A retake can add a second feedback row from the same person, and it can't be deduplicated, which we accept.
- TODO(FN Brno): their own SPIS contact (we link the MZd SPIS page for now), and how someone withdraws a mentor sign-up. `/privacy` says "u projektového týmu".
- The readiness pulse for everyone (involvement, readiness for the NIS) is still open. The support-band question is a first piece of it.

**Pitch angle:** "People who struggle get a hand from SPIS, not a red mark. People who do well get the chance to become mentors. And nobody's answers can be traced back to their results."

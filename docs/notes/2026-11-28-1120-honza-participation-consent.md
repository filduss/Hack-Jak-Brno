# Consent to take part, full privacy notice, withdrawal
**Who:** honza · **When:** 2026-11-28 11:20 · **Type:** decision

**Context:** FN Brno is a public body and the users are its own employees. Until now nothing asked them to agree to anything, `/privacy` was missing most of what GDPR Art. 13 requires, the IT-mentor sign-up stored a name without explicit consent, and there was no way to withdraw. Not legal advice. Filip's review and FN Brno's DPO have the final word.

**Options:**
- *Legal basis:* **consent, Art. 6(1)(a)** **or** public task, Art. 6(1)(e), with a plain "I have read this" tick. → consent. The team asked for it, and it holds up here: EDPB Guidelines 05/2020 §21 allow employee consent when refusing has no consequences, and our design guarantees that (voluntary, pseudonymous, aggregates of 5+ only after the round ends, no HR use). If FN Brno's DPO prefers (e), the checkbox wording changes to "Beru na vědomí…" and the "Účast je dobrovolná" section changes. Nothing else does.
- *Placement:* a checkbox on the code screen **or** a separate "Než začnete" screen. → the checkbox. It keeps the flow one screen shorter for people who struggle with computers. "Informed" is covered by a layered notice (EDPB transparency guidelines): the key facts sit under the checkbox, marked with *, and the full notice is one link away.
- *Withdrawal (Art. 7(3)):* a text note only **or** a real delete button. → the delete button. Withdrawing has to be as easy as giving consent. Since we never know who someone is (Art. 11), the browser session is the only moment we can find their data, so the button is on the results screen.

**Outcome:**
- **Start screen.** An unticked checkbox "Souhlasím s podmínkami účasti *" (unticked per CJEU C-673/17 Planet49). Under it: voluntary, no consequences, nobody sees results under your name, not a performance review, can withdraw. Then a link to `/privacy`.
  - `enterCode` refuses without the tick. The client check alone is not enough.
  - `Participant.consentVersion` records which notice version the person agreed to (Art. 7(1): the controller must be able to show consent); `createdAt` gives the time.
  - The text and facts live in `web/src/lib/consent.ts`. **Bump `CONSENT_VERSION` when the meaning of the notice changes.**
- **Mentor sign-up.** It has its own unticked consent (Art. 7(2): a separate purpose needs a separate consent). The server stores the name only when `mentorConsent === true`. Admin got an "Odebrat" button so the team can honour a withdrawal.
- **Deletion.** "Smazat mé odpovědi" on the results screen leads to `/delete` (a confirmation step) and then `/deleted`. It deletes the participant with all attempts and answers (cascade) and clears the cookie. It works after the round ended too. Unlinked feedback rows can't be found, which the screen and `/privacy` say openly.
- **`/privacy` is now a full Art. 13 notice in plain Czech.** It covers:
  - the controller (FN Brno, Jihlavská 20, IČO 65269705, checked against FN Brno's own documents), purpose, legal basis, voluntariness and ZP § 316;
  - what we store and don't, who sees what, where data lives, retention, no automated decisions or AI (Art. 22, AI Act), no emotion inference;
  - rights with the Art. 11 caveat, complaints to ÚOOÚ, cookies, a data map (DPIA-ready) and the notice version.
- **WHO** issues no binding law. We align with *Ethics and governance of AI for health* (autonomy, informed consent, transparency). Czech law: zákon 110/2019 Sb., ZP § 316, zákon 99/2019 Sb. (the checkboxes are native, labelled, ≥ 56 px, and errors are announced).

**Consequences:**
- TODO(FN Brno), shown on `/privacy` as "doplní FN Brno před spuštěním": DPO contact, retention period, server operator (processor, Art. 28), and DPO confirmation of the legal basis.
- Admin sees mentors only after a round ends, so a withdrawal sent during a round is carried out after it ends.
- Retention is not automatic. The admin deletes a round (cascade, including feedback and mentors). Automatic deletion after a set period is a follow-up once FN Brno sets the period.
- Cut for now: the accessibility statement page (still mandatory under zákon 99/2019 Sb., separate task).
- Re-entering the code in the same browser asks for consent again and updates the version.

**Pitch angle:** "Before anyone starts, they see in three lines that it is voluntary, anonymous to management and not a performance review, and they agree with one tick. They can take it back with one button, and their answers are gone."

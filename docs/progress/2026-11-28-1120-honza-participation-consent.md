# Consent to take part, full privacy notice, delete my answers
**Who:** honza · **When:** 2026-11-28 11:20 · **Area:** frontend

**Done:** The code screen has an unticked consent checkbox with the key facts. The server refuses without it and stores `Participant.consentVersion`. The mentor sign-up has its own consent, and admin can remove a mentor. "Smazat mé odpovědi" on the results screen deletes the session's attempts and answers. `/privacy` is now a full GDPR Art. 13 notice with a data map. A Playwright walk-through passed: no tick → error and no session; tick → `/check` with the version stored; mentor without tick → error, with tick → stored; delete → all rows and the cookie gone.
**Why this way:** `docs/notes/2026-11-28-1120-honza-participation-consent.md`
**Blockers / risks:** FN Brno must fill in the DPO contact, retention, server operator and DPO confirmation of the legal basis (placeholders are visible on `/privacy`).
**Next:** Accessibility statement page. Filip's legal review of the notice text.
**Pitch angle:** One tick to join, one button to take it back.
